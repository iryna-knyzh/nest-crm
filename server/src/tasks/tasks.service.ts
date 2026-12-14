import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { skipTake, toPaginated } from '../common/paginate';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

const include = {
  client: { select: { id: true, name: true } },
  deal: { select: { id: true, title: true } },
  assignee: { select: { id: true, name: true } },
} satisfies Prisma.TaskInclude;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  buildWhere(q: QueryTasksDto, currentUserId: number, now = new Date()): Prisma.TaskWhereInput {
    const where: Prisma.TaskWhereInput = {
      status: q.status,
      priority: q.priority,
      assigneeId: q.mine ? currentUserId : q.assigneeId,
    };
    if (q.overdue) {
      where.dueDate = { lt: now };
      where.status = q.status && q.status !== 'DONE' ? q.status : { not: 'DONE' };
    }
    if (q.search?.trim()) where.title = { contains: q.search.trim(), mode: 'insensitive' };
    return where;
  }

  async findAll(q: QueryTasksDto, currentUserId: number) {
    const where = this.buildWhere(q, currentUserId);
    const orderBy: Prisma.TaskOrderByWithRelationInput =
      q.sortBy === 'dueDate' ? { dueDate: { sort: q.order, nulls: 'last' } } : { [q.sortBy]: q.order };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({ where, include, orderBy, ...skipTake(q.page, q.limit) }),
      this.prisma.task.count({ where }),
    ]);
    return toPaginated(data, total, q.page, q.limit);
  }

  create(dto: CreateTaskDto, currentUserId: number) {
    return this.prisma.task.create({ data: { ...dto, assigneeId: dto.assigneeId ?? currentUserId }, include });
  }

  async update(id: number, dto: UpdateTaskDto) {
    await this.ensureExists(id);
    return this.prisma.task.update({ where: { id }, data: dto, include });
  }

  async remove(id: number) {
    await this.ensureExists(id);
    await this.prisma.task.delete({ where: { id } });
  }

  private async ensureExists(id: number) {
    if (!(await this.prisma.task.findUnique({ where: { id }, select: { id: true } }))) {
      throw new NotFoundException(`Task #${id} not found`);
    }
  }
}
