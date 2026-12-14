import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DealStage, Prisma, Role } from '@prisma/client';
import { skipTake, toPaginated } from '../common/paginate';
import { PrismaService } from '../prisma/prisma.service';
import { CLOSED_STAGES, canTransition } from './deal-stage.rules';
import { CreateDealDto } from './dto/create-deal.dto';
import { QueryDealsDto } from './dto/query-deals.dto';
import { UpdateDealDto } from './dto/update-deal.dto';

const include = {
  client: { select: { id: true, name: true } },
  owner: { select: { id: true, name: true } },
} satisfies Prisma.DealInclude;

@Injectable()
export class DealsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(q: QueryDealsDto) {
    const where: Prisma.DealWhereInput = {
      stage: q.stage,
      clientId: q.clientId,
      ownerId: q.ownerId,
      amount: q.minAmount != null || q.maxAmount != null ? { gte: q.minAmount, lte: q.maxAmount } : undefined,
      title: q.search?.trim() ? { contains: q.search.trim(), mode: 'insensitive' } : undefined,
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.deal.findMany({ where, include, orderBy: { [q.sortBy]: q.order }, ...skipTake(q.page, q.limit) }),
      this.prisma.deal.count({ where }),
    ]);
    return toPaginated(data, total, q.page, q.limit);
  }

  /** All open + recently closed deals grouped by stage for the kanban board. */
  async board() {
    const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
    const deals = await this.prisma.deal.findMany({
      where: { OR: [{ stage: { notIn: CLOSED_STAGES } }, { closedAt: { gte: since } }] },
      include,
      orderBy: { updatedAt: 'desc' },
    });
    const columns = Object.fromEntries(Object.values(DealStage).map((s) => [s, [] as typeof deals]));
    for (const d of deals) columns[d.stage].push(d);
    return columns;
  }

  async findOne(id: number) {
    const deal = await this.prisma.deal.findUnique({ where: { id }, include: { ...include, tasks: true } });
    if (!deal) throw new NotFoundException(`Deal #${id} not found`);
    return deal;
  }

  async create(dto: CreateDealDto, currentUserId: number) {
    const client = await this.prisma.client.findUnique({ where: { id: dto.clientId }, select: { id: true } });
    if (!client) throw new BadRequestException(`Client #${dto.clientId} does not exist`);
    return this.prisma.deal.create({ data: { ...dto, ownerId: dto.ownerId ?? currentUserId }, include });
  }

  async update(id: number, dto: UpdateDealDto) {
    await this.findOne(id);
    return this.prisma.deal.update({ where: { id }, data: dto, include });
  }

  async changeStage(id: number, stage: DealStage, role: Role) {
    const deal = await this.findOne(id);
    if (!canTransition(deal.stage, stage, role)) {
      throw new BadRequestException(`Cannot move deal from ${deal.stage} to ${stage}`);
    }
    const closing = CLOSED_STAGES.includes(stage);
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.deal.update({
        where: { id },
        data: { stage, closedAt: closing ? new Date() : null },
        include,
      });
      // A won deal turns the lead into an active client.
      if (stage === DealStage.WON) {
        await tx.client.update({ where: { id: deal.clientId }, data: { status: 'ACTIVE' } });
      }
      return updated;
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.deal.delete({ where: { id } });
  }
}
