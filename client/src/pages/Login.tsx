import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { z } from 'zod';
import { errorMessage } from '../api/http';
import { useAuth } from '../auth/AuthContext';
import { ErrorNote, Field } from '../components/ui';

const schema = z.object({
  email: z.email('Невірний email'),
  password: z.string().min(6, 'Мінімум 6 символів'),
});
type Form = z.infer<typeof schema>;

const demo = [
  { label: 'Адмін', email: 'admin@demo.ua' },
  { label: 'Менеджер', email: 'manager@demo.ua' },
];

export function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, setValue, formState } = useForm<Form>({ resolver: zodResolver(schema) });

  if (user) return <Navigate to="/" replace />;

  const onSubmit = async (v: Form) => {
    setError(null);
    try {
      await login(v.email, v.password);
      navigate('/');
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
        <span className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent">C</span> Nest CRM
        </span>
        <div>
          <p className="max-w-md text-3xl leading-snug font-semibold tracking-tight">
            Клієнти, воронка угод і задачі команди — в одному місці.
          </p>
          <p className="mt-4 max-w-md text-sm text-white/60">
            Pet-проєкт: NestJS · Prisma · PostgreSQL · React · React Query. Ліди приймаються через API з ключем,
            суми угод перераховуються в гривні за курсом НБУ.
          </p>
        </div>
        <span className="text-xs text-white/40">REST API документація — /api/docs</span>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-5" noValidate>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Вхід</h1>
            <p className="mt-1 text-sm text-muted">Демо-доступ: пароль <code className="num">demo1234</code></p>
          </div>
          <div className="flex gap-2">
            {demo.map((d) => (
              <button
                type="button"
                key={d.email}
                className="btn-ghost flex-1"
                onClick={() => {
                  setValue('email', d.email);
                  setValue('password', 'demo1234');
                }}
              >
                {d.label}
              </button>
            ))}
          </div>
          <Field label="Email" error={formState.errors.email?.message}>
            <input className="input" type="email" autoComplete="email" {...register('email')} />
          </Field>
          <Field label="Пароль" error={formState.errors.password?.message}>
            <input className="input" type="password" autoComplete="current-password" {...register('password')} />
          </Field>
          {error && <ErrorNote>{error}</ErrorNote>}
          <button className="btn-primary w-full" disabled={formState.isSubmitting}>
            {formState.isSubmitting ? 'Входимо…' : 'Увійти'}
          </button>
        </form>
      </div>
    </div>
  );
}
