import { Injectable, Logger } from '@nestjs/common';
import { DealStage } from '@prisma/client';
import { NbuService } from '../integrations/nbu/nbu.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly nbu: NbuService,
  ) {}

  async summary(userId: number) {
    const now = new Date();
    const [clients, leads, byStage, myOpenTasks, overdueTasks] = await Promise.all([
      this.prisma.client.count(),
      this.prisma.client.count({ where: { status: 'LEAD' } }),
      this.prisma.deal.groupBy({ by: ['stage', 'currency'], _sum: { amount: true }, _count: true }),
      this.prisma.task.count({ where: { assigneeId: userId, status: { not: 'DONE' } } }),
      this.prisma.task.count({ where: { status: { not: 'DONE' }, dueDate: { lt: now } } }),
    ]);

    // Convert every amount to UAH. If NBU is unreachable we still return counts.
    let rates: Awaited<ReturnType<NbuService['getRates']>> | null = null;
    try {
      rates = await this.nbu.getRates();
    } catch (e) {
      this.logger.warn('Dashboard without UAH totals: rates unavailable');
    }

    const pipeline = Object.values(DealStage).map((stage) => {
      const rows = byStage.filter((r) => r.stage === stage);
      const amountUah = rates
        ? rows.reduce((sum, r) => sum + Number(r._sum.amount ?? 0) * rates!.rates[r.currency], 0)
        : null;
      return { stage, count: rows.reduce((s, r) => s + r._count, 0), amountUah: amountUah && Math.round(amountUah) };
    });

    const won = pipeline.find((p) => p.stage === 'WON')!.count;
    const lost = pipeline.find((p) => p.stage === 'LOST')!.count;

    return {
      clients,
      leads,
      myOpenTasks,
      overdueTasks,
      winRate: won + lost ? Math.round((won / (won + lost)) * 100) : null,
      pipeline,
      rates: rates && { ...rates.rates, date: rates.date, stale: rates.stale },
    };
  }
}
