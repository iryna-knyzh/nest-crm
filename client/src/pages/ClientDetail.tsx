import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, useClient, useSave } from '../api/hooks';
import { errorMessage } from '../api/http';
import type { Task } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { ClientForm } from '../components/ClientForm';
import { DealForm } from '../components/DealForm';
import { TaskForm } from '../components/TaskForm';
import { TaskRow } from '../components/TaskRow';
import { Badge, Empty, ErrorNote } from '../components/ui';
import { date, money } from '../lib/format';
import { clientStatusLabel, clientTypeLabel, stageLabel, tone } from '../lib/labels';

export function ClientDetail() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: c, isLoading, error } = useClient(id);
  const del = useSave(api.deleteClient, ['clients', 'dashboard', 'board']);
  const [modal, setModal] = useState<'edit' | 'deal' | 'task' | Task | null>(null);

  if (isLoading) return <p className="text-muted">Завантаження…</p>;
  if (error || !c) return <ErrorNote>{errorMessage(error)}</ErrorNote>;

  const remove = () => {
    if (confirm(`Видалити «${c.name}» разом з угодами та задачами?`)) {
      del.mutate(c.id, { onSuccess: () => navigate('/clients') });
    }
  };

  return (
    <>
      <Link to="/clients" className="text-sm text-muted hover:text-ink">← Клієнти</Link>
      <div className="mt-3 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{c.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Badge className={tone[c.status]}>{clientStatusLabel[c.status]}</Badge>
            <span>{clientTypeLabel[c.type]}</span>
            {c.source && <span>· джерело: {c.source}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => setModal('edit')}>Редагувати</button>
          {user?.role === 'ADMIN' && <button className="btn-ghost text-rose-600" onClick={remove}>Видалити</button>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="mb-4 font-semibold">Дані</h2>
          <dl className="space-y-3 text-sm">
            {[
              ['Email', c.email],
              ['Телефон', c.phone],
              ['ЄДРПОУ / РНОКПП', c.edrpou],
              ['Відповідальний', c.owner?.name],
              ['Створено', date(c.createdAt)],
            ].map(([k, v]) => (
              <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="mt-0.5">{v || '—'}</dd></div>
            ))}
          </dl>
          {c.notes && <p className="mt-4 rounded-lg bg-paper p-3 text-sm whitespace-pre-line">{c.notes}</p>}
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className="card">
            <header className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-semibold">Угоди</h2>
              <button className="btn-ghost px-2.5 py-1" onClick={() => setModal('deal')}>+ Угода</button>
            </header>
            <ul className="divide-y divide-line">
              {c.deals.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <span className="font-medium">{d.title}</span>
                  <span className="flex items-center gap-3">
                    <span className="num">{money(d.amount, d.currency)}</span>
                    <Badge className={tone[d.stage] ?? 'bg-accent-soft text-accent'}>{stageLabel[d.stage]}</Badge>
                  </span>
                </li>
              ))}
            </ul>
            {c.deals.length === 0 && <Empty>Угод поки немає</Empty>}
          </section>

          <section className="card">
            <header className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-semibold">Задачі</h2>
              <button className="btn-ghost px-2.5 py-1" onClick={() => setModal('task')}>+ Задача</button>
            </header>
            <ul className="divide-y divide-line">
              {c.tasks.map((t) => <TaskRow key={t.id} task={t} showClient={false} onOpen={() => setModal(t)} />)}
            </ul>
            {c.tasks.length === 0 && <Empty>Задач немає</Empty>}
          </section>
        </div>
      </div>

      {modal === 'edit' && <ClientForm client={c} onClose={() => setModal(null)} />}
      {modal === 'deal' && <DealForm clientId={c.id} onClose={() => setModal(null)} />}
      {modal === 'task' && <TaskForm clientId={c.id} onClose={() => setModal(null)} />}
      {modal && typeof modal === 'object' && <TaskForm task={modal} onClose={() => setModal(null)} />}
    </>
  );
}
