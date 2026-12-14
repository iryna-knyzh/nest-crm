import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { skipTake, toPaginated } from '../common/paginate';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClientDto } from './dto/create-client.dto';
import { QueryClientsDto } from './dto/query-clients.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  buildWhere(q: Pick<QueryClientsDto, 'search' | 'status' | 'type' | 'ownerId'>): Prisma.ClientWhereInput {
    const where: Prisma.ClientWhereInput = {};
    if (q.status) where.status = q.status;
    if (q.type) where.type = q.type;
    if (q.ownerId) where.ownerId = q.ownerId;
    if (q.search?.trim()) {
      const s = q.search.trim();
      where.OR = [
        { name: { contains: s, mode: 'insensitive' } },
        { email: { contains: s, mode: 'insensitive' } },
        { phone: { contains: s } },
        { edrpou: { startsWith: s } },
      ];
    }
    return where;
  }

  async findAll(q: QueryClientsDto) {
    const where = this.buildWhere(q);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.client.findMany({
        where,
        orderBy: { [q.sortBy]: q.order },
        ...skipTake(q.page, q.limit),
        include: { owner: { select: { id: true, name: true } }, _count: { select: { deals: true, tasks: true } } },
      }),
      this.prisma.client.count({ where }),
    ]);
    return toPaginated(data, total, q.page, q.limit);
  }

  async findOne(id: number) {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true } },
        deals: { orderBy: { createdAt: 'desc' } },
        tasks: { orderBy: { dueDate: 'asc' }, include: { assignee: { select: { id: true, name: true } } } },
      },
    });
    if (!client) throw new NotFoundException(`Client #${id} not found`);
    return client;
  }

  create(dto: CreateClientDto, currentUserId: number) {
    return this.prisma.client.create({ data: { ...dto, ownerId: dto.ownerId ?? currentUserId } });
  }

  async update(id: number, dto: UpdateClientDto) {
    await this.ensureExists(id);
    return this.prisma.client.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.ensureExists(id);
    await this.prisma.client.delete({ where: { id } });
  }

  private async ensureExists(id: number) {
    const found = await this.prisma.client.findUnique({ where: { id }, select: { id: true } });
    if (!found) throw new NotFoundException(`Client #${id} not found`);
  }
}
