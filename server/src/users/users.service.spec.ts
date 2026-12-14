import { ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UsersService } from './users.service';

describe('UsersService.create', () => {
  const prisma = { user: { findUnique: jest.fn(), create: jest.fn() } };
  const service = new UsersService(prisma as any);
  const dto = { email: 'New@Demo.ua', name: 'Нова', password: 'secret1' };

  beforeEach(() => jest.clearAllMocks());

  it('rejects a duplicate email with 409', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1 });
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('stores a bcrypt hash, never the password, and hides the hash in the response', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await service.create(dto);
    const { data, select } = prisma.user.create.mock.calls[0][0];
    expect(data.email).toBe('new@demo.ua');
    expect(data).not.toHaveProperty('password');
    expect(await bcrypt.compare('secret1', data.passwordHash)).toBe(true);
    expect(select).not.toHaveProperty('passwordHash');
  });
});
