import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { Currency } from '@prisma/client';

export type Rates = Record<Currency, number>;

interface NbuRate {
  cc: string;
  rate: number;
  exchangedate: string;
}

const NBU_URL = 'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json';

/**
 * Official UAH exchange rates from the National Bank of Ukraine.
 * - 5s timeout per attempt, 3 attempts with backoff
 * - results cached for 1 hour
 * - if NBU is down, the last good rates are served (stale-if-error)
 */
@Injectable()
export class NbuService {
  private readonly logger = new Logger(NbuService.name);
  private cache: { rates: Rates; date: string; fetchedAt: number } | null = null;

  static readonly TTL_MS = 60 * 60 * 1000;
  static readonly TIMEOUT_MS = 5000;
  static readonly ATTEMPTS = 3;

  constructor(private readonly fetchFn: typeof fetch = fetch) {}

  async getRates(): Promise<{ rates: Rates; date: string; stale: boolean }> {
    if (this.cache && Date.now() - this.cache.fetchedAt < NbuService.TTL_MS) {
      return { rates: this.cache.rates, date: this.cache.date, stale: false };
    }
    try {
      const fresh = await this.fetchWithRetry();
      this.cache = { ...fresh, fetchedAt: Date.now() };
      return { ...fresh, stale: false };
    } catch (err) {
      this.logger.warn(`NBU rates unavailable: ${(err as Error).message}`);
      if (this.cache) return { rates: this.cache.rates, date: this.cache.date, stale: true };
      throw new ServiceUnavailableException('Exchange rates are temporarily unavailable');
    }
  }

  async toUah(amount: number, currency: Currency): Promise<number> {
    if (currency === Currency.UAH) return amount;
    const { rates } = await this.getRates();
    return Math.round(amount * rates[currency] * 100) / 100;
  }

  private async fetchWithRetry(): Promise<{ rates: Rates; date: string }> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= NbuService.ATTEMPTS; attempt++) {
      try {
        return await this.fetchOnce();
      } catch (err) {
        lastError = err;
        if (attempt < NbuService.ATTEMPTS) await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
      }
    }
    throw lastError;
  }

  private async fetchOnce(): Promise<{ rates: Rates; date: string }> {
    const res = await this.fetchFn(NBU_URL, { signal: AbortSignal.timeout(NbuService.TIMEOUT_MS) });
    if (!res.ok) throw new Error(`NBU responded with HTTP ${res.status}`);
    const body = (await res.json()) as NbuRate[];
    const find = (cc: string) => {
      const item = body.find((r) => r.cc === cc);
      if (!item || typeof item.rate !== 'number') throw new Error(`NBU response has no ${cc} rate`);
      return item;
    };
    const usd = find('USD');
    return { rates: { UAH: 1, USD: usd.rate, EUR: find('EUR').rate }, date: usd.exchangedate };
  }
}
