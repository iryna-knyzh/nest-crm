import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { api, useSave, useUsers } from '../api/hooks';
import { errorMessage } from '../api/http';
import type { Client } from '../api/types';
import { clientStatusLabel, clientTypeLabel } from '../lib/labels';
import { ErrorNote, Field, Modal } from './ui';

const schema = z.object({
  name: z.string().trim().min(2, 'Мінімум 2 символи'),
  type: z.enum(['PERSON', 'COMPANY']),
  status: z.enum(['LEAD', 'ACTIVE', 'ARCHIVED']),
  email: z.union([z.literal(''), z.email('Невірний email')]).optional(),
  phone: z.union([z.literal(''), z.string().regex(/^\+380\d{9}$/, 'Формат +380XXXXXXXXX')]).optional(),
  edrpou: z.union([z.literal(''), z.string().regex(/^(\d{8}|\d{10})$/, 'ЄДРПОУ — 8 цифр, РНОКПП — 10')]).optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  ownerId: z.string().optional(),
});
type Form = z.infer<typeof schema>;

export function ClientForm({ client, onClose }: { client?: Client; onClose: () => void }) {
  const { data: users } = useUsers();
  const save = useSave(api.saveClient, ['clients', 'client', 'dashboard']);
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: client?.name ?? '',
      type: client?.type ?? 'COMPANY',
      status: client?.status ?? 'LEAD',
      email: client?.email ?? '',
      phone: client?.phone ?? '',
      edrpou: client?.edrpou ?? '',
      source: client?.source ?? '',
      notes: client?.notes ?? '',
      ownerId: client?.ownerId ? String(client.ownerId) : '',
    },
  });

  const onSubmit = (v: Form) => {
    // Empty strings -> undefined so the API's optional validators skip them.
    const body = Object.fromEntries(Object.entries(v).map(([k, val]) => [k, val === '' ? undefined : val]));
    save.mutate(
      { ...body, id: client?.id, ownerId: v.ownerId ? Number(v.ownerId) : undefined } as Partial<Client>,
      { onSuccess: onClose },
    );
  };

  return (
    <Modal title={client ? 'Редагувати клієнта' : 'Новий клієнт'} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2">
          <Field label="Назва / ПІБ" error={errors.name?.message}><input className="input" {...register('name')} /></Field>
        </div>
        <Field label="Тип">
          <select className="input" {...register('type')}>
            {Object.entries(clientTypeLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="Статус">
          <select className="input" {...register('status')}>
            {Object.entries(clientStatusLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="Email" error={errors.email?.message}><input className="input" type="email" {...register('email')} /></Field>
        <Field label="Телефон" error={errors.phone?.message}><input className="input" placeholder="+380" {...register('phone')} /></Field>
        <Field label="ЄДРПОУ / РНОКПП" error={errors.edrpou?.message}><input className="input num" inputMode="numeric" {...register('edrpou')} /></Field>
        <Field label="Джерело"><input className="input" placeholder="website, tender…" {...register('source')} /></Field>
        <div className="sm:col-span-2">
          <Field label="Відповідальний">
            <select className="input" {...register('ownerId')}>
              <option value="">— я —</option>
              {users?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Нотатки"><textarea className="input min-h-20" {...register('notes')} /></Field>
        </div>
        {save.error && <div className="sm:col-span-2"><ErrorNote>{errorMessage(save.error)}</ErrorNote></div>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Скасувати</button>
          <button className="btn-primary" disabled={save.isPending}>{save.isPending ? 'Збереження…' : 'Зберегти'}</button>
        </div>
      </form>
    </Modal>
  );
}
