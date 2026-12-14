import { Link } from 'react-router-dom';
import { api, useSave } from '../api/hooks';
import type { Task } from '../api/types';
import { date, isOverdue } from '../lib/format';
import { priorityLabel, tone } from '../lib/labels';
import { Badge } from './ui';

export function TaskRow({ task, onOpen, showClient = true }: { task: Task; onOpen: () => void; showClient?: boolean }) {
  const toggle = useSave(api.saveTask, ['tasks', 'client', 'dashboard']);
  const done = task.status === 'DONE';
  const overdue = isOverdue(task.dueDate, done);
  return (
    <li className="flex items-start gap-3 px-4 py-3 hover:bg-paper/60">
      <input
        type="checkbox"
        className="mt-1 h-4 w-4 accent-[var(--color-accent)]"
        checked={done}
        disabled={toggle.isPending}
        onChange={() => toggle.mutate({ id: task.id, status: done ? 'TODO' : 'DONE' })}
        aria-label={`Позначити «${task.title}» виконаною`}
      />
      <button onClick={onOpen} className="min-w-0 flex-1 text-left">
        <div className={`text-sm font-medium ${done ? 'text-muted line-through' : ''}`}>{task.title}</div>
        <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
          {showClient && task.client && <span>{task.client.name}</span>}
          {task.deal && <span>· {task.deal.title}</span>}
          {task.assignee && <span>· {task.assignee.name}</span>}
        </div>
      </button>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <Badge className={tone[task.priority]}>{priorityLabel[task.priority]}</Badge>
        <span className={`text-xs ${overdue ? 'font-medium text-rose-600' : 'text-muted'}`}>{date(task.dueDate)}</span>
      </div>
      {showClient && task.client && <Link to={`/clients/${task.client.id}`} className="sr-only">Клієнт</Link>}
    </li>
  );
}
