import { BadRequestException } from '@nestjs/common';
import { LeadsService } from './leads.service';

describe('LeadsService.intake', () => {
  const tx = {
    client: { findFirst: jest.fn(), create: jest.fn() },
    deal: { create: jest.fn().mockResolvedValue({ id: 10 }) },
    task: { create: jest.fn() },
  };
  const prisma = { $transaction: jest.fn((fn: (t: typeof tx) => unknown) => fn(tx)) };
  const service = new LeadsService(prisma as any);
  const lead = { name: 'Петро', email: 'Petro@Mail.UA', subject: 'Сайт', source: 'landing' };

  beforeEach(() => jest.clearAllMocks());

  it('requires email or phone', async () => {
    await expect(service.intake({ name: 'X', subject: 'Y', source: 'z' })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('creates a new LEAD client, a deal and a follow-up task', async () => {
    tx.client.findFirst.mockResolvedValue(null);
    tx.client.create.mockResolvedValue({ id: 1, name: 'Петро', ownerId: null });

    const res = await service.intake(lead);

    expect(tx.client.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ email: 'petro@mail.ua', status: 'LEAD' }),
    });
    expect(tx.deal.create).toHaveBeenCalledWith({ data: expect.objectContaining({ clientId: 1, amount: 0 }) });
    expect(tx.task.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ dealId: 10, priority: 'HIGH', dueDate: expect.any(Date) }),
    });
    expect(res).toEqual({ clientId: 1, dealId: 10, duplicate: false });
  });

  it('reuses an existing client found by email or phone', async () => {
    tx.client.findFirst.mockResolvedValue({ id: 5, name: 'Петро', ownerId: 2 });

    const res = await service.intake({ ...lead, phone: '+380501234567' });

    expect(tx.client.findFirst).toHaveBeenCalledWith({
      where: { OR: [{ email: 'petro@mail.ua' }, { phone: '+380501234567' }] },
    });
    expect(tx.client.create).not.toHaveBeenCalled();
    expect(tx.task.create).toHaveBeenCalledWith({ data: expect.objectContaining({ assigneeId: 2 }) });
    expect(res.duplicate).toBe(true);
  });
});
