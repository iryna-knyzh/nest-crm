import type { Currency } from '../api/types';

export const money = (amount: number | string, currency: Currency = 'UAH') =>
  new Intl.NumberFormat('uk-UA', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(amount));

export const date = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('uk-UA', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso)) : '—';

export const isOverdue = (iso: string | null, done: boolean) => !!iso && !done && new Date(iso) < new Date();
