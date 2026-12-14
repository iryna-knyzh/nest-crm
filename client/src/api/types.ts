export type Role = 'ADMIN' | 'MANAGER';
export type ClientType = 'PERSON' | 'COMPANY';
export type ClientStatus = 'LEAD' | 'ACTIVE' | 'ARCHIVED';
export type DealStage = 'NEW' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';
export type Currency = 'UAH' | 'USD' | 'EUR';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Ref {
  id: number;
  name: string;
}

export interface User extends Ref {
  email: string;
  role: Role;
}

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; pages: number };
}

export interface Client {
  id: number;
  name: string;
  type: ClientType;
  status: ClientStatus;
  email: string | null;
  phone: string | null;
  edrpou: string | null;
  source: string | null;
  notes: string | null;
  ownerId: number | null;
  owner: Ref | null;
  createdAt: string;
  _count?: { deals: number; tasks: number };
}

export interface Deal {
  id: number;
  title: string;
  amount: string;
  currency: Currency;
  stage: DealStage;
  closedAt: string | null;
  clientId: number;
  client: Ref;
  owner: Ref | null;
  createdAt: string;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  client: Ref | null;
  deal: { id: number; title: string } | null;
  assignee: Ref | null;
}

export interface ClientDetail extends Client {
  deals: Deal[];
  tasks: Task[];
}

export interface Dashboard {
  clients: number;
  leads: number;
  myOpenTasks: number;
  overdueTasks: number;
  winRate: number | null;
  pipeline: { stage: DealStage; count: number; amountUah: number | null }[];
  rates: { USD: number; EUR: number; date: string; stale: boolean } | null;
}
