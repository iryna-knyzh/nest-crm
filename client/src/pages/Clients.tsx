import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useClients, useUsers } from '../api/hooks';
import { ClientForm } from '../components/ClientForm';
import { Badge, Empty, ErrorNote, PageHeader, Pagination, SortHeader } from '../components/ui';
import { date } from '../lib/format';
import { clientStatusLabel, clientTypeLabel, tone } from '../lib/labels';
import { useQueryParams } from '../lib/useQueryParams';

const defaults = { page: '1', search: '', status: '', type: '', ownerId: '', sortBy: 'createdAt', order: 'desc' };

export function Clients() {
  const [p, set] = useQueryParams(defaults);
  const [search, setSearch] = useState(p.search);
  const [creating, setCreating] = useState(false);
  const { data: users } = useUsers();
  const { data, isLoading, isFetching, error } = useClients({ ...p, limit: 10 });

  // Debounce search input -> URL.
  useEffect(() => {
    const t = setTimeout(() => search !== p.search && set({ search }), 300);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const sort = (field: string) =>
    set({ sortBy: field, order: p.sortBy === field && p.order === 'asc' ? 'desc' : 'asc' });

  return (
    <>
      <PageHeader title="Клієнти" subtitle="Фільтри зберігаються в URL — посиланням можна поділитись" action={<button className="btn-primary" onClick={() => setCreating(true)}>+ Клієнт</button>} />

      <div className="card">
        <div className="flex flex-wrap gap-2 border-b border-line p-3">
          <input className="input w-full sm:max-w-xs sm:flex-1" placeholder="Пошук: назва, email, телефон, ЄДРПОУ" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="input w-auto" value={p.status} onChange={(e) => set({ status: e.target.value })} aria-label="Статус">
            <option value="">Усі статуси</option>
            {Object.entries(clientStatusLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <select className="input w-auto" value={p.type} onChange={(e) => set({ type: e.target.value })} aria-label="Тип">
            <option value="">Усі типи</option>
            {Object.entries(clientTypeLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <select className="input w-auto" value={p.ownerId} onChange={(e) => set({ ownerId: e.target.value })} aria-label="Відповідальний">
            <option value="">Усі менеджери</option>
            {users?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          {isFetching && <span className="self-center text-xs text-muted">оновлення…</span>}
        </div>

        {error ? <div className="p-4"><ErrorNote>Не вдалося завантажити клієнтів</ErrorNote></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr className="border-b border-line">
                  <th className="px-4 py-3 font-medium"><SortHeader field="name" label="Клієнт" sortBy={p.sortBy} order={p.order as 'asc'} onSort={sort} /></th>
                  <th className="px-4 py-3 font-medium"><SortHeader field="status" label="Статус" sortBy={p.sortBy} order={p.order as 'asc'} onSort={sort} /></th>
                  <th className="hidden px-4 py-3 font-medium md:table-cell">Контакти</th>
                  <th className="hidden px-4 py-3 font-medium lg:table-cell">Відповідальний</th>
                  <th className="px-4 py-3 text-right font-medium">Угоди</th>
                  <th className="hidden px-4 py-3 font-medium sm:table-cell"><SortHeader field="createdAt" label="Створено" sortBy={p.sortBy} order={p.order as 'asc'} onSort={sort} /></th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((c) => (
                  <tr key={c.id} className="border-b border-line last:border-0 hover:bg-paper/60">
                    <td className="px-4 py-3">
                      <Link to={`/clients/${c.id}`} className="font-medium hover:text-accent">{c.name}</Link>
                      <div className="text-xs text-muted">{clientTypeLabel[c.type]}{c.edrpou && <span className="num"> · {c.edrpou}</span>}</div>
                    </td>
                    <td className="px-4 py-3"><Badge className={tone[c.status]}>{clientStatusLabel[c.status]}</Badge></td>
                    <td className="hidden px-4 py-3 text-muted md:table-cell">
                      <div>{c.email ?? '—'}</div>
                      <div className="num text-xs">{c.phone}</div>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">{c.owner?.name ?? '—'}</td>
                    <td className="num px-4 py-3 text-right">{c._count?.deals ?? 0}</td>
                    <td className="hidden px-4 py-3 text-muted sm:table-cell">{date(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!isLoading && data?.data.length === 0 && <Empty>Нічого не знайдено. Спробуйте змінити фільтри.</Empty>}
            {isLoading && <Empty>Завантаження…</Empty>}
          </div>
        )}
        {data && <Pagination {...data.meta} onChange={(page) => set({ page: String(page) }, false)} />}
      </div>

      {creating && <ClientForm onClose={() => setCreating(false)} />}
    </>
  );
}
