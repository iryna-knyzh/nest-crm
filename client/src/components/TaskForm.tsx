import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { api, useSave, useUsers } from '../api/hooks';
import { errorMessage } from '../api/http';
import type { Task } from '../api/types';
import { priorityLabel, taskStatusLabel } from '../lib/labels';
import { ErrorNote, Field, Modal } from './ui';

const schema = z.object({
  title: z.string().trim().min(2, 'Мінімум 2 символи'),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z.string().optional(),
  assigneeId: z.string().optional(),
});
type Form = z.infer<typeof schema>;

export function TaskForm({ task, clientId, onClose }: { task?: Task; clientId?: number; onClose: () => void }) {
  const { data: users } = useUsers();
  const save = useSave(api.saveTask, ['tasks', 'client', 'dashboard']);
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'TODO',
      priority: task?.priority ?? 'MEDIUM',
      dueDate: task?.dueDate?.slice(0, 10) ?? '',
      assigneeId: task?.assignee ? String(task.assignee.id) : '',
    },
  });

  const onSubmit = (v: Form) =>
    save.mutate(
      {
        id: task?.id,
        title: v.title,
        description: v.description || undefined,
        status: v.status,
        priority: v.priority,
        dueDate: v.dueDate ? new Date(`${v.dueDate}T18:00:00`).toISOString() : undefined,
        assigneeId: v.assigneeId ? Number(v.assigneeId) : undefined,
        ...(task ? {} : { clientId }),
      },
      { onSuccess: onClose },
    );

  return (
    <Modal title={task ? 'Задача' : 'Нова задача'} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2">
          <Field label="Що зробити" error={errors.title?.message}><input className="input" {...register('title')} /></Field>
        </div>
        <Field label="Статус">
          <select className="input" {...register('status')}>
            {Object.entries(taskStatusLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="Пріоритет">
          <select className="input" {...register('priority')}>
            {Object.entries(priorityLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="Дедлайн"><input className="input" type="date" {...register('dueDate')} /></Field>
        <Field label="Виконавець">
          <select className="input" {...register('assigneeId')}>
            <option value="">— я —</option>
            {users?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Опис"><textarea className="input min-h-20" {...register('description')} /></Field>
        </div>
        {save.error && <div className="sm:col-span-2"><ErrorNote>{errorMessage(save.error)}</ErrorNote></div>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Скасувати</button>
          <button className="btn-primary" disabled={save.isPending}>Зберегти</button>
        </div>
      </form>
    </Modal>
  );
}
