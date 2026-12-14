import { useState } from 'react';
import { useTasks, useUsers } from '../api/hooks';
import type { Task } from '../api/types';
import { TaskForm } from '../components/TaskForm';
import { TaskRow } from '../components/TaskRow';
import { Empty, PageHeader, Pagination } from '../components/ui';
import { priorityLabel, taskStatusLabel } from '../lib/labels';
import { useQueryParams } from '../lib/useQueryParams';

const defaults = { page: '1', status: '', priority: '', assigneeId: '', mine: '', overdue: '', sortBy: 'dueDate', order: 'asc' };

export function Tasks() {
  const [p, set] = useQueryParams(defaults);
  const [open, setOpen] = useState<Task | 'new' | null>(null);
  const { data: users } = useUsers();
  const { data, isLoading } = useTasks({ ...p, limit: 15 });

  const chip = (key: 'mine' | 'overdue', label: string) => (
    <button
      onClick={() => set({ [key]: p[key] ? '' : 'true' })}
      className={`btn px-3 py-1.5 ${p[key] ? 'bg-ink text-white' : 'border border-line bg-white'}`}
      aria-pressed={!!p[key]}
    >
      {label}
    </button>
  );

  return (
    <>
      <PageHeader title="Задачі" action={<button className="btn-primary" onClick={() => setOpen('new')}>+ Задача</button>} />
      <div className="card">
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
          {chip('mine', 'Мої')}
          {chip('overdue', 'Прострочені')}
          <select className="input w-auto" value={p.status} onChange={(e) => set({ status: e.target.value })} aria-label="Статус">
            <option value="">Усі статуси</option>
            {Object.entries(taskStatusLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <select className="input w-auto" value={p.priority} onChange={(e) => set({ priority: e.target.value })} aria-label="Пріоритет">
            <option value="">Будь-який пріоритет</option>
            {Object.entries(priorityLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          {!p.mine && (
            <select className="input w-auto" value={p.assigneeId} onChange={(e) => set({ assigneeId: e.target.value })} aria-label="Виконавець">
              <option value="">Усі виконавці</option>
              {users?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          )}
          <select
            className="input ml-auto w-auto"
            value={`${p.sortBy}:${p.order}`}
            onChange={(e) => { const [sortBy, order] = e.target.value.split(':'); set({ sortBy, order }); }}
            aria-label="Сортування"
          >
            <option value="dueDate:asc">Дедлайн ↑</option>
            <option value="dueDate:desc">Дедлайн ↓</option>
            <option value="priority:desc">Пріоритет</option>
            <option value="createdAt:desc">Нові спершу</option>
          </select>
        </div>
        <ul className="divide-y divide-line">
          {data?.data.map((t) => <TaskRow key={t.id} task={t} onOpen={() => setOpen(t)} />)}
        </ul>
        {isLoading && <Empty>Завантаження…</Empty>}
        {data?.data.length === 0 && <Empty>Задач немає 🎉</Empty>}
        {data && <Pagination {...data.meta} onChange={(page) => set({ page: String(page) }, false)} />}
      </div>
      {open && <TaskForm task={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
    </>
  );
}
