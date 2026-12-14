import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DealsService } from './deals.service';

describe('DealsService', () => {
  const tx = { deal: { update: jest.fn() }, client: { update: jest.fn() } };
  const prisma = {
    deal: { findUnique: jest.fn(), create: jest.fn() },
    client: { findUnique: jest.fn() },
    $transaction: jest.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
  };
  const service = new DealsService(prisma as any);
  const deal = (stage: string) => ({ id: 1, clientId: 3, stage });

  beforeEach(() => jest.clearAllMocks());

  describe('changeStage', () => {
    it('throws 404 for a missing deal', async () => {
      prisma.deal.findUnique.mockResolvedValue(null);
      await expect(service.changeStage(1, 'QUALIFIED', 'MANAGER')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('rejects a transition the rules forbid', async () => {
      prisma.deal.findUnique.mockResolvedValue(deal('NEW'));
      await expect(service.changeStage(1, 'WON', 'MANAGER')).rejects.toBeInstanceOf(BadRequestException);
      expect(tx.deal.update).not.toHaveBeenCalled();
    });

    it('closing as WON sets closedAt and activates the client', async () => {
      prisma.deal.findUnique.mockResolvedValue(deal('NEGOTIATION'));
      await service.changeStage(1, 'WON', 'MANAGER');
      expect(tx.deal.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { stage: 'WON', closedAt: expect.any(Date) } }),
      );
      expect(tx.client.update).toHaveBeenCalledWith({ where: { id: 3 }, data: { status: 'ACTIVE' } });
    });

    it('reopening clears closedAt and leaves the client alone', async () => {
      prisma.deal.findUnique.mockResolvedValue(deal('LOST'));
      await service.changeStage(1, 'NEGOTIATION', 'ADMIN');
      expect(tx.deal.update).toHaveBeenCalledWith(expect.objectContaining({ data: { stage: 'NEGOTIATION', closedAt: null } }));
      expect(tx.client.update).not.toHaveBeenCalled();
    });
  });

  it('create rejects an unknown client with 400', async () => {
    prisma.client.findUnique.mockResolvedValue(null);
    await expect(service.create({ title: 'T', amount: 1, clientId: 99 }, 1)).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.deal.create).not.toHaveBeenCalled();
  });
});
