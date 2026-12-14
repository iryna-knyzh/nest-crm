import { NotFoundException } from '@nestjs/common';
import { ClientsService } from './clients.service';

describe('ClientsService', () => {
  const prisma = {
    client: { findMany: jest.fn(), count: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
  };
  const service = new ClientsService(prisma as any);

  beforeEach(() => jest.clearAllMocks());

  describe('buildWhere', () => {
    it('returns an empty filter by default', () => {
      expect(service.buildWhere({})).toEqual({});
    });

    it('combines exact filters with a case-insensitive search', () => {
      const where = service.buildWhere({ status: 'LEAD', ownerId: 2, search: '  Дія ' });
      expect(where.status).toBe('LEAD');
      expect(where.ownerId).toBe(2);
      expect(where.OR).toContainEqual({ name: { contains: 'Дія', mode: 'insensitive' } });
    });

    it('ignores a blank search', () => {
      expect(service.buildWhere({ search: '   ' })).toEqual({});
    });
  });

  it('paginates and sorts', async () => {
    prisma.client.findMany.mockResolvedValue([{ id: 1 }]);
    prisma.client.count.mockResolvedValue(25);
    const res = await service.findAll({ page: 2, limit: 10, order: 'asc', sortBy: 'name' } as any);
    expect(prisma.client.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 10, take: 10, orderBy: { name: 'asc' } }),
    );
    expect(res.meta).toEqual({ total: 25, page: 2, limit: 10, pages: 3 });
  });

  it('sets the current user as owner by default', async () => {
    await service.create({ name: 'ТОВ Тест' }, 7);
    expect(prisma.client.create).toHaveBeenCalledWith({ data: { name: 'ТОВ Тест', ownerId: 7 } });
  });

  it('throws 404 when updating a missing client', async () => {
    prisma.client.findUnique.mockResolvedValue(null);
    await expect(service.update(99, { name: 'X' })).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.client.update).not.toHaveBeenCalled();
  });
});
