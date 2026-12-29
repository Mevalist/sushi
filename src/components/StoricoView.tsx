import { useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import type { DinnerRecord } from '../types';

interface StoricoViewProps {
  history: DinnerRecord[];
  onDeleteDinner: (id: string) => void;
}

export function StoricoView({ history, onDeleteDinner }: StoricoViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('it-IT', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Storico serate
        </h1>
        <p className="mt-1 text-sm text-muted tabular-nums">
          {history.length === 0
            ? 'Nessuna serata salvata'
            : `${history.length} ${history.length === 1 ? 'serata salvata' : 'serate salvate'} sul tuo telefono`}
        </p>
      </div>

      {history.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-14 text-center">
          <p className="text-base font-medium text-ink">Lo storico è vuoto</p>
          <p className="mt-1 text-sm text-muted">
            A fine cena apri Somma e tocca &quot;Salva e nuova serata&quot;.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((record) => {
            const isOpen = expandedId === record.id;
            const isConfirming = confirmDeleteId === record.id;

            const dishMap = new Map<string, { name: string; pieces: number }>();
            for (const e of record.entries) {
              const prev = dishMap.get(e.dishId) ?? { name: e.dishName, pieces: 0 };
              dishMap.set(e.dishId, {
                name: e.dishName,
                pieces: prev.pieces + e.servings,
              });
            }
            const groupedDishes = Array.from(dishMap.values()).sort(
              (a, b) => b.pieces - a.pieces
            );

            const hasFriends = record.importedFriends.length > 0;

            return (
              <article
                key={record.id}
                className="overflow-hidden rounded-xl border border-line bg-surface"
              >
                <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId(isOpen ? null : record.id)}
                    className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-semibold text-ink">
                        {record.restaurantName}
                      </h2>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted tabular-nums">
                        <span>{formatDate(record.dateIso)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {hasFriends
                            ? `${record.totalPieces} pz totali`
                            : `${record.myPieces} ${record.myPieces === 1 ? 'pezzo' : 'pezzi'}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {hasFriends
                            ? `${record.totalWater} ${record.totalWater === 1 ? 'bicchiere totale' : 'bicchieri totali'}`
                            : `${record.myWater} ${record.myWater === 1 ? 'bicchiere' : 'bicchieri'} d'acqua`}
                        </span>
                      </div>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-muted" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-muted" />
                    )}
                  </button>
                </div>

                {isOpen && (
                  <div className="space-y-4 border-t border-line bg-washi/40 px-4 py-4 sm:px-5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-lg border border-line bg-surface p-3">
                        <div className="text-xs font-medium text-muted">
                          {record.userName || 'Tu'}
                        </div>
                        <div className="mt-1 font-display text-lg font-bold text-sushi tabular-nums">
                          {record.myPieces} pz
                        </div>
                        <div className="text-xs text-muted tabular-nums">
                          {record.myWater} {record.myWater === 1 ? 'bicchiere' : 'bicchieri'} d&apos;acqua
                        </div>
                      </div>

                      {record.importedFriends.map((f) => (
                        <div
                          key={f.id}
                          className="rounded-lg border border-line bg-surface p-3"
                        >
                          <div className="truncate text-xs font-medium text-muted">{f.name}</div>
                          <div className="mt-1 font-display text-lg font-bold text-ink tabular-nums">
                            {f.totalPieces} pz
                          </div>
                          <div className="text-xs text-muted tabular-nums">
                            {f.waterGlasses} {f.waterGlasses === 1 ? 'bicchiere' : 'bicchieri'} d&apos;acqua
                          </div>
                        </div>
                      ))}
                    </div>

                    {groupedDishes.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold text-muted">I tuoi piatti</h3>
                        <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-surface">
                          {groupedDishes.map((d) => (
                            <li
                              key={d.name}
                              className="flex items-center justify-between px-3.5 py-2 text-sm"
                            >
                              <span className="truncate text-ink">{d.name}</span>
                              <span className="ml-3 shrink-0 text-xs text-muted tabular-nums">
                                {d.pieces} pz
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {isConfirming ? (
                        <>
                          <span className="text-xs text-muted">Eliminare questa serata?</span>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-9 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-ink cursor-pointer"
                          >
                            Annulla
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteDinner(record.id);
                              setConfirmDeleteId(null);
                              setExpandedId(null);
                            }}
                            className="h-9 rounded-lg bg-sushi px-3 text-xs font-medium text-white cursor-pointer"
                          >
                            Elimina
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(record.id)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-muted hover:bg-surface hover:text-sushi cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Elimina serata</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
