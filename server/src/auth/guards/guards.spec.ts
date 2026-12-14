import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiKeyGuard } from './api-key.guard';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

const ctx = (req: object) =>
  ({
    switchToHttp: () => ({ getRequest: () => req }),
    getHandler: () => null,
    getClass: () => null,
  }) as unknown as ExecutionContext;

describe('ApiKeyGuard', () => {
  const guard = new ApiKeyGuard({ get: () => 'secret-key' } as any);

  it('accepts the right key', () => {
    expect(guard.canActivate(ctx({ headers: { 'x-api-key': 'secret-key' } }))).toBe(true);
  });

  it.each([
    ['missing', {}],
    ['wrong', { 'x-api-key': 'secret-kez' }],
    ['different length', { 'x-api-key': 'short' }],
  ])('rejects a %s key', (_, headers) => {
    expect(() => guard.canActivate(ctx({ headers }))).toThrow(UnauthorizedException);
  });

  it('rejects everything when no key is configured', () => {
    const open = new ApiKeyGuard({ get: () => undefined } as any);
    expect(() => open.canActivate(ctx({ headers: { 'x-api-key': '' } }))).toThrow(UnauthorizedException);
  });
});

describe('RolesGuard', () => {
  const guardFor = (roles?: string[]) =>
    new RolesGuard({ getAllAndOverride: () => roles } as unknown as Reflector);

  it('allows any user when no roles are required', () => {
    expect(guardFor(undefined).canActivate(ctx({ user: { role: 'MANAGER' } }))).toBe(true);
  });

  it('checks the user role', () => {
    expect(guardFor(['ADMIN']).canActivate(ctx({ user: { role: 'ADMIN' } }))).toBe(true);
    expect(guardFor(['ADMIN']).canActivate(ctx({ user: { role: 'MANAGER' } }))).toBe(false);
    expect(guardFor(['ADMIN']).canActivate(ctx({}))).toBe(false);
  });
});

describe('JwtAuthGuard', () => {
  it('lets @Public() routes through without a token', () => {
    const guard = new JwtAuthGuard({ getAllAndOverride: () => true } as unknown as Reflector);
    expect(guard.canActivate(ctx({ headers: {} }))).toBe(true);
  });
});
