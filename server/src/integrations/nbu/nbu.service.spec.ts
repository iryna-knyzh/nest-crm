import { ServiceUnavailableException } from '@nestjs/common';
import { NbuService } from './nbu.service';

const okResponse = (usd = 41.5, eur = 45) =>
  ({
    ok: true,
    status: 200,
    json: async () => [
      { cc: 'USD', rate: usd, exchangedate: '14.12.2026' },
      { cc: 'EUR', rate: eur, exchangedate: '14.12.2026' },
    ],
  }) as Response;

describe('NbuService', () => {
  beforeAll(() => jest.spyOn(global, 'setTimeout').mockImplementation(((fn: () => void) => { fn(); return 0; }) as any));
  afterAll(() => jest.restoreAllMocks());

  it('parses and caches rates', async () => {
    const fetchFn = jest.fn().mockResolvedValue(okResponse());
    const svc = new NbuService(fetchFn as any);
    expect((await svc.getRates()).rates).toEqual({ UAH: 1, USD: 41.5, EUR: 45 });
    await svc.getRates();
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('converts to UAH', async () => {
    const svc = new NbuService(jest.fn().mockResolvedValue(okResponse()) as any);
    expect(await svc.toUah(100, 'USD')).toBe(4150);
    expect(await svc.toUah(100, 'UAH')).toBe(100);
  });

  it('retries on failure, then succeeds', async () => {
    const fetchFn = jest.fn().mockRejectedValueOnce(new Error('timeout')).mockResolvedValue(okResponse());
    const svc = new NbuService(fetchFn as any);
    await expect(svc.getRates()).resolves.toMatchObject({ stale: false });
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('throws 503 when NBU is down and nothing is cached', async () => {
    const fetchFn = jest.fn().mockResolvedValue({ ok: false, status: 502 });
    const svc = new NbuService(fetchFn as any);
    await expect(svc.getRates()).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(fetchFn).toHaveBeenCalledTimes(NbuService.ATTEMPTS);
  });

  it('serves stale rates when NBU goes down after a good fetch', async () => {
    const fetchFn = jest.fn().mockResolvedValueOnce(okResponse()).mockRejectedValue(new Error('down'));
    const svc = new NbuService(fetchFn as any);
    await svc.getRates();
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + NbuService.TTL_MS + 1);
    await expect(svc.getRates()).resolves.toMatchObject({ stale: true, rates: { USD: 41.5 } });
  });
});
