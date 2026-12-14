import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, useBoard, useSave } from '../api/hooks';
import { errorMessage } from '../api/http';
import type { Deal, DealStage } from '../api/types';
import { DealForm } from '../components/DealForm';
import { ErrorNote, PageHeader } from '../components/ui';
import { money } from '../lib/format';
import { STAGES, stageLabel } from '../lib/labels';

const accent: Partial<Record<DealStage, string>> = { WON: 'border-t-emerald-500', LOST: 'border-t-rose-400' };

export function Deals() {
  const { data, isLoading } = useBoard();
  const qc = useQueryClient();
  const move = useSave(api.moveDeal, ['board', 'dashboard', 'clients']);
  const [dragId, setDragId] = useState<number | null>(null);
  const [over, setOver] = useState<DealStage | null>(null);
  const [creating, setCreating] = useState(false);

  const moveTo = (deal: Deal, stage: DealStage) => {
    if (!data || deal.stage === stage) return;
    // Optimistic update: move the card now, roll back if the API rejects the transition.
    const prev = data;
    qc.setQueryData<Record<DealStage, Deal[]>>(['board'], {
      ...data,
      [deal.stage]: data[deal.stage].filter((d) => d.id !== deal.id),
      [stage]: [{ ...deal, stage }, ...data[stage]],
    });
    move.mutate({ id: deal.id, stage }, { onError: () => qc.setQueryData(['board'], prev) });
  };

  const drop = (stage: DealStage) => {
    setOver(null);
    const deal = data && STAGES.flatMap((s) => data[s]).find((d) => d.id === dragId);
    if (deal) moveTo(deal, stage);
  };

  return (
    <>
      <PageHeader
        title="Угоди"
        subtitle="Перетягніть картку між етапами. Виграти можна лише з «Переговорів»; закриті угоди відкриває адмін."
        action={<button className="btn-primary" onClick={() => setCreating(true)}>+ Угода</button>}
      />
      {move.error && <div className="mb-4"><ErrorNote>{errorMessage(move.error)}</ErrorNote></div>}
      {isLoading && <p className="text-muted">Завантаження…</p>}

      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
        {data && STAGES.map((stage) => {
          const deals = data[stage];
          const sum = deals.reduce((s, d) => s + Number(d.amount), 0);
          return (
            <section
              key={stage}
              onDragOver={(e) => { e.preventDefault(); setOver(stage); }}
              onDragLeave={() => setOver(null)}
              onDrop={() => drop(stage)}
              className={`flex w-72 shrink-0 snap-start flex-col rounded-xl border border-t-4 border-line bg-white/50 ${accent[stage] ?? 'border-t-accent'} ${over === stage ? 'ring-2 ring-accent/30' : ''}`}
            >
              <header className="flex items-baseline justify-between px-3 py-3">
                <h2 className="text-sm font-semibold">{stageLabel[stage]} <span className="font-normal text-muted">{deals.length}</span></h2>
                {deals.length > 0 && deals.every((d) => d.currency === deals[0].currency) && (
                  <span className="num text-xs text-muted">{money(sum, deals[0].currency)}</span>
                )}
              </header>
              <div className="flex min-h-24 flex-1 flex-col gap-2 px-2 pb-2">
                {deals.map((d) => (
                  <article
                    key={d.id}
                    draggable
                    onDragStart={() => setDragId(d.id)}
                    onDragEnd={() => setDragId(null)}
                    className={`cursor-grab rounded-lg border border-line bg-white p-3 shadow-xs active:cursor-grabbing ${dragId === d.id ? 'opacity-40' : ''}`}
                  >
                    <div className="text-sm font-medium leading-snug">{d.title}</div>
                    <Link to={`/clients/${d.clientId}`} className="mt-1 block text-xs text-muted hover:text-accent">{d.client.name}</Link>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="num font-medium">{money(d.amount, d.currency)}</span>
                      <span className="text-muted">{d.owner?.name.split(' ')[0]}</span>
                    </div>
                    {/* Touch devices have no HTML5 drag & drop: offer a select instead. */}
                    <select
                      className="input mt-2 py-1 text-xs sm:hidden"
                      value={d.stage}
                      aria-label="Етап"
                      onChange={(e) => moveTo(d, e.target.value as DealStage)}
                    >
                      {STAGES.map((s) => <option key={s} value={s}>{stageLabel[s]}</option>)}
                    </select>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {creating && <DealForm onClose={() => setCreating(false)} />}
    </>
  );
}
