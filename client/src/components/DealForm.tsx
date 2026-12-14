import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { api, useClients, useSave } from '../api/hooks';
import { errorMessage } from '../api/http';
import { ErrorNote, Field, Modal } from './ui';

const schema = z.object({
  title: z.string().trim().min(2, 'Мінімум 2 символи'),
  amount: z.coerce.number<string>().min(0, 'Не може бути відʼємною'),
  currency: z.enum(['UAH', 'USD', 'EUR']),
  clientId: z.string().min(1, 'Оберіть клієнта'),
});
type Form = z.input<typeof schema>;
type Out = z.output<typeof schema>;

export function DealForm({ clientId, onClose }: { clientId?: number; onClose: () => void }) {
  const { data: clients } = useClients({ limit: 100, sortBy: 'name', order: 'asc' });
  const save = useSave(api.saveDeal, ['board', 'client', 'clients', 'dashboard']);
  const { register, handleSubmit, formState: { errors } } = useForm<Form, unknown, Out>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', amount: '0', currency: 'UAH', clientId: clientId ? String(clientId) : '' },
  });

  return (
    <Modal title="Нова угода" onClose={onClose}>
      <form
        className="grid gap-4 sm:grid-cols-3"
        noValidate
        onSubmit={handleSubmit((v) => save.mutate({ ...v, clientId: Number(v.clientId) }, { onSuccess: onClose }))}
      >
        <div className="sm:col-span-3">
          <Field label="Назва" error={errors.title?.message}><input className="input" {...register('title')} /></Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Сума" error={errors.amount?.message}><input className="input num" type="number" step="0.01" {...register('amount')} /></Field>
        </div>
        <Field label="Валюта">
          <select className="input" {...register('currency')}>
            <option>UAH</option><option>USD</option><option>EUR</option>
          </select>
        </Field>
        <div className="sm:col-span-3">
          <Field label="Клієнт" error={errors.clientId?.message}>
            <select className="input" {...register('clientId')} disabled={!!clientId}>
              <option value="">—</option>
              {clients?.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>
        {save.error && <div className="sm:col-span-3"><ErrorNote>{errorMessage(save.error)}</ErrorNote></div>}
        <div className="flex justify-end gap-2 sm:col-span-3">
          <button type="button" className="btn-ghost" onClick={onClose}>Скасувати</button>
          <button className="btn-primary" disabled={save.isPending}>Створити</button>
        </div>
      </form>
    </Modal>
  );
}
