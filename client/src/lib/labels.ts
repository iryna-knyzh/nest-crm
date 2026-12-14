import type { ClientStatus, ClientType, DealStage, TaskPriority, TaskStatus } from '../api/types';

export const stageLabel: Record<DealStage, string> = {
  NEW: 'Нова',
  QUALIFIED: 'Кваліфікована',
  PROPOSAL: 'Пропозиція',
  NEGOTIATION: 'Переговори',
  WON: 'Виграна',
  LOST: 'Програна',
};
export const STAGES = Object.keys(stageLabel) as DealStage[];

export const clientStatusLabel: Record<ClientStatus, string> = { LEAD: 'Лід', ACTIVE: 'Активний', ARCHIVED: 'Архів' };
export const clientTypeLabel: Record<ClientType, string> = { PERSON: 'Фізособа / ФОП', COMPANY: 'Юрособа' };
export const taskStatusLabel: Record<TaskStatus, string> = { TODO: 'До виконання', IN_PROGRESS: 'В роботі', DONE: 'Готово' };
export const priorityLabel: Record<TaskPriority, string> = { LOW: 'Низький', MEDIUM: 'Середній', HIGH: 'Високий' };

export const tone: Record<string, string> = {
  LEAD: 'bg-amber-100 text-amber-800',
  ACTIVE: 'bg-emerald-100 text-emerald-800',
  ARCHIVED: 'bg-stone-200 text-stone-600',
  WON: 'bg-emerald-100 text-emerald-800',
  LOST: 'bg-rose-100 text-rose-700',
  HIGH: 'bg-rose-100 text-rose-700',
  MEDIUM: 'bg-amber-100 text-amber-800',
  LOW: 'bg-stone-200 text-stone-600',
  DONE: 'bg-emerald-100 text-emerald-800',
  IN_PROGRESS: 'bg-accent-soft text-accent',
  TODO: 'bg-stone-200 text-stone-700',
};
