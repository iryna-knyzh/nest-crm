import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

// Real bcrypt behaviour, but `compare` is observable.
jest.mock('bcryptjs', () => {
  const actual = jest.requireActual('bcryptjs');
  return { ...actual, compare: jest.fn(actual.compare) };
});

describe('AuthService', () => {
  const prisma = { user: { findUnique: jest.fn() } };
  const jwt = { signAsync: jest.fn().mockResolvedValue('token') };
  const service = new AuthService(prisma as any, jwt as any);

  beforeEach(() => jest.clearAllMocks());

  it('returns a token for valid credentials', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1, email: 'a@b.c', name: 'A', role: 'ADMIN', passwordHash: await bcrypt.hash('secret1', 4),
    });
    const res = await service.login({ email: 'A@B.C', password: 'secret1' });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { email: 'a@b.c' } });
    expect(res.accessToken).toBe('token');
    expect(res.user).not.toHaveProperty('passwordHash');
  });

  it('rejects a wrong password', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, passwordHash: await bcrypt.hash('secret1', 4) });
    await expect(service.login({ email: 'a@b.c', password: 'nope123' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects an unknown email after a full bcrypt compare (no timing leak)', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.login({ email: 'x@y.z', password: 'secret1' })).rejects.toBeInstanceOf(UnauthorizedException);
    expect(bcrypt.compare).toHaveBeenCalledTimes(1);
  });
});
