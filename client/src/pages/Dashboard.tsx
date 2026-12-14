import { Link } from 'react-router-dom';
import { useDashboard } from '../api/hooks';
import { ErrorNote, PageHeader } from '../components/ui';
import { money } from '../lib/format';
import { stageLabel } from '../lib/labels';

export function Dashboard() {
  const { data, isLoading, error } = useDashboard();
  if (isLoading) return <p className="text-muted">Завантаження…</p>;
  if (error || !data) return <ErrorNote>Не вдалося завантажити дашборд</ErrorNote>;

  const open = data.pipeline.filter((p) => !['WON', 'LOST'].includes(p.stage));
  const maxAmount = Math.max(1, ...open.map((p) => p.amountUah ?? 0));
  const openTotal = open.reduce((s, p) => s + (p.amountUah ?? 0), 0);

  const stats = [
    { label: 'Клієнтів', value: data.clients, to: '/clients' },
    { label: 'Нових лідів', value: data.leads, to: '/clients?status=LEAD' },
    { label: 'Мої відкриті задачі', value: data.myOpenTasks, to: '/tasks?mine=true' },
    { label: 'Прострочені задачі', value: data.overdueTasks, to: '/tasks?overdue=true', alert: data.overdueTasks > 0 },
  ];

  return (
    <>
      <PageHeader title="Огляд" subtitle="Стан воронки та задач команди" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="card p-5 transition hover:border-ink/30">
            <div className="text-sm text-muted">{s.label}</div>
            <div className={`num mt-2 text-3xl ${s.alert ? 'text-rose-600' : ''}`}>{s.value}</div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="font-semibold">Відкрита воронка</h2>
            <span className="num text-sm text-muted">{data.rates ? money(openTotal) : 'курс НБУ недоступний'}</span>
          </div>
          <ul className="space-y-4">
            {open.map((p) => (
              <li key={p.stage}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span>{stageLabel[p.stage]} <span className="text-muted">· {p.count}</span></span>
                  <span className="num">{p.amountUah != null ? money(p.amountUah) : '—'}</span>
                </div>
                <div className="h-2 rounded-full bg-paper">
                  <div className="h-2 rounded-full bg-accent" style={{ width: `${((p.amountUah ?? 0) / maxAmount) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card flex flex-col gap-5 p-6">
          <div>
            <h2 className="font-semibold">Win rate</h2>
            <div className="num mt-2 text-4xl">{data.winRate != null ? `${data.winRate}%` : '—'}</div>
            <p className="mt-1 text-xs text-muted">виграні серед закритих угод</p>
          </div>
          {data.rates && (
            <div className="border-t border-line pt-5">
              <h2 className="text-sm font-semibold">Курс НБУ на {data.rates.date}</h2>
              <dl className="num mt-2 space-y-1 text-sm">
                <div className="flex justify-between"><dt className="text-muted">USD</dt><dd>{data.rates.USD.toFixed(2)} ₴</dd></div>
                <div className="flex justify-between"><dt className="text-muted">EUR</dt><dd>{data.rates.EUR.toFixed(2)} ₴</dd></div>
              </dl>
              {data.rates.stale && <p className="mt-2 text-xs text-amber-700">НБУ недоступний — показано останній відомий курс</p>}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
