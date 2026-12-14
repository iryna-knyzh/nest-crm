import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from './http';
import type { Client, ClientDetail, Dashboard, Deal, DealStage, Paginated, Task, User } from './types';

type Params = Record<string, string | number | boolean | undefined>;

const clean = (p: Params) => Object.fromEntries(Object.entries(p).filter(([, v]) => v !== '' && v !== undefined));
const get = <T,>(url: string, params?: Params) => http.get<T>(url, { params: params && clean(params) }).then((r) => r.data);

export const useDashboard = () => useQuery({ queryKey: ['dashboard'], queryFn: () => get<Dashboard>('/dashboard') });
export const useUsers = () => useQuery({ queryKey: ['users'], queryFn: () => get<User[]>('/users'), staleTime: 5 * 60_000 });

export const useClients = (params: Params) =>
  useQuery({ queryKey: ['clients', params], queryFn: () => get<Paginated<Client>>('/clients', params), placeholderData: keepPreviousData });
export const useClient = (id: number) => useQuery({ queryKey: ['client', id], queryFn: () => get<ClientDetail>(`/clients/${id}`) });

export const useBoard = () => useQuery({ queryKey: ['board'], queryFn: () => get<Record<DealStage, Deal[]>>('/deals/board') });

export const useTasks = (params: Params) =>
  useQuery({ queryKey: ['tasks', params], queryFn: () => get<Paginated<Task>>('/tasks', params), placeholderData: keepPreviousData });

/** Generic mutation that refreshes the listed query keys on success. */
export function useSave<TBody, TRes = unknown>(fn: (body: TBody) => Promise<TRes>, invalidate: string[]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] })),
  });
}

export const api = {
  saveClient: ({ id, ...body }: Partial<Client> & { id?: number }) =>
    (id ? http.patch(`/clients/${id}`, body) : http.post('/clients', body)).then((r) => r.data),
  deleteClient: (id: number) => http.delete(`/clients/${id}`),
  saveDeal: ({ id, ...body }: { id?: number; title: string; amount: number; currency: string; clientId?: number }) =>
    (id ? http.patch(`/deals/${id}`, body) : http.post('/deals', body)).then((r) => r.data),
  moveDeal: ({ id, stage }: { id: number; stage: DealStage }) => http.patch(`/deals/${id}/stage`, { stage }).then((r) => r.data),
  saveTask: ({ id, ...body }: Record<string, unknown> & { id?: number }) =>
    (id ? http.patch(`/tasks/${id}`, body) : http.post('/tasks', body)).then((r) => r.data),
  deleteTask: (id: number) => http.delete(`/tasks/${id}`),
};
