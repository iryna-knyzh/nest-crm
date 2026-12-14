import { DashboardService } from './dashboard.service';

describe('DashboardService.summary', () => {
  const prisma = {
    client: { count: jest.fn().mockResolvedValue(10) },
    task: { count: jest.fn().mockResolvedValue(2) },
    deal: {
      groupBy: jest.fn().mockResolvedValue([
        { stage: 'NEW', currency: 'UAH', _sum: { amount: 1000 }, _count: 1 },
        { stage: 'NEW', currency: 'USD', _sum: { amount: 100 }, _count: 2 },
        { stage: 'WON', currency: 'UAH', _sum: { amount: 500 }, _count: 3 },
        { stage: 'LOST', currency: 'UAH', _sum: { amount: 0 }, _count: 1 },
      ]),
    },
  };
  const rates = { rates: { UAH: 1, USD: 40, EUR: 45 }, date: '14.12.2026', stale: false };

  it('sums the pipeline in UAH and computes the win rate', async () => {
    const svc = new DashboardService(prisma as any, { getRates: jest.fn().mockResolvedValue(rates) } as any);
    const res = await svc.summary(1);
    expect(res.pipeline.find((p) => p.stage === 'NEW')).toEqual({ stage: 'NEW', count: 3, amountUah: 5000 });
    expect(res.winRate).toBe(75);
    expect(res.rates).toMatchObject({ USD: 40, stale: false });
  });

  it('still returns counts when NBU is unavailable', async () => {
    const svc = new DashboardService(prisma as any, { getRates: jest.fn().mockRejectedValue(new Error('503')) } as any);
    const res = await svc.summary(1);
    expect(res.rates).toBeNull();
    expect(res.pipeline.every((p) => p.amountUah === null)).toBe(true);
    expect(res.clients).toBe(10);
  });
});
