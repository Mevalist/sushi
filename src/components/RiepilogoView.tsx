import { useMemo, useState, type FormEvent } from 'react';
import { Check, Copy, Droplets, Plus, RotateCcw, Trash2, Users } from 'lucide-react';
import type { ImportedFriend, OrderEntry } from '../types';
import {
  computeCategoryBreakdown,
  computeCombinedDishBreakdown,
  computeCombinedStats,
  computePersonalTotals,
  decodeShareCode,
  encodeShareCode,
  formatCombinedShareText,
  formatPersonalShareText,
  validateManualFriend,
} from '../utils/sushiLogic';

interface RiepilogoViewProps {
  userName: string;
  waterGlasses: number;
  entries: OrderEntry[];
  importedFriends: ImportedFriend[];
  onImportFriend: (friend: ImportedFriend) => void;
  onRemoveImportedFriend: (id: string) => void;
  onOpenSaveDinner: () => void;
}

export function RiepilogoView({
  userName,
  waterGlasses,
  entries,
  importedFriends,
  onImportFriend,
  onRemoveImportedFriend,
  onOpenSaveDinner,
}: RiepilogoViewProps) {
  const [copiedMode, setCopiedMode] = useState<'message' | 'code' | 'combined' | null>(null);
  const [addMode, setAddMode] = useState<'code' | 'manual'>('code');
  const [codeInput, setCodeInput] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualPieces, setManualPieces] = useState('');
  const [manualWater, setManualWater] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const myTotals = useMemo(
    () => computePersonalTotals(entries, waterGlasses),
    [entries, waterGlasses]
  );
  const myCode = useMemo(
    () => encodeShareCode(userName, entries, waterGlasses),
    [userName, entries, waterGlasses]
  );
  const combined = useMemo(
    () => computeCombinedStats(userName, entries, waterGlasses, importedFriends),
    [userName, entries, waterGlasses, importedFriends]
  );
  const categories = useMemo(() => computeCategoryBreakdown(entries), [entries]);
  const combinedDishes = useMemo(
    () => computeCombinedDishBreakdown(entries, importedFriends),
    [entries, importedFriends]
  );

  const hasMyData = myTotals.totalPieces > 0 || myTotals.waterGlasses > 0;
  const hasAnyData = combined.totalPieces > 0 || combined.totalWater > 0;

  const maxPieces = Math.max(...combined.people.map((p) => p.totalPieces), 1);
  const maxWater = Math.max(...combined.people.map((p) => p.waterGlasses), 1);
  const maxCatPieces = Math.max(...categories.map((c) => c.totalPieces), 1);

  const copyText = async (text: string, mode: 'message' | 'code' | 'combined') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedMode(mode);
    window.setTimeout(() => setCopiedMode(null), 2200);
  };

  const handleImportSubmit = (e: FormEvent) => {
    e.preventDefault();
    setImportError(null);

    if (addMode === 'code') {
      const res = decodeShareCode(codeInput);
      if (!res.valid) {
        setImportError(res.error);
        return;
      }
      onImportFriend(res.friend);
      setCodeInput('');
      return;
    }

    const res = validateManualFriend({
      name: manualName,
      pieces: manualPieces,
      water: manualWater,
    });
    if (!res.valid) {
      setImportError(res.error);
      return;
    }
    onImportFriend(res.friend);
    setManualName('');
    setManualPieces('');
    setManualWater('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Condividi e somma
          </h1>
          <p className="mt-1 text-sm text-muted tabular-nums">
            {importedFriends.length > 0
              ? `Totale gruppo (${combined.people.length} persone): ${combined.totalPieces} pz · ${combined.totalWater} ${combined.totalWater === 1 ? 'bicchiere' : 'bicchieri'}`
              : `Il tuo conto: ${myTotals.totalPieces} pz · ${myTotals.distinctDishes} ${myTotals.distinctDishes === 1 ? 'tipo' : 'tipi'} · ${myTotals.waterGlasses} ${myTotals.waterGlasses === 1 ? 'bicchiere' : 'bicchieri'}`}
          </p>
        </div>

        <button
          type="button"
          disabled={!hasAnyData}
          onClick={onOpenSaveDinner}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-sushi px-4 text-sm font-medium text-white whitespace-nowrap hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Salva e nuova serata</span>
        </button>
      </div>

      {/* Share my account + Add friends' accounts side-by-side */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Share my code */}
        <section className="flex flex-col justify-between rounded-xl border border-line bg-surface p-5">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              1. Manda il tuo conto
            </h2>
            <p className="mt-1 text-xs text-muted">
              Copia il riepilogo con il codice da inviare su WhatsApp a fine serata per fare la somma.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg bg-washi p-3.5 text-center">
              <div>
                <div className="font-display text-xl font-bold text-sushi tabular-nums">
                  {myTotals.totalPieces}
                </div>
                <div className="text-[11px] text-muted">Pezzi</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-ink tabular-nums">
                  {myTotals.distinctDishes}
                </div>
                <div className="text-[11px] text-muted">
                  {myTotals.distinctDishes === 1 ? 'Tipo' : 'Tipi'}
                </div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-water tabular-nums">
                  {myTotals.waterGlasses}
                </div>
                <div className="text-[11px] text-muted">Acqua</div>
              </div>
            </div>

            {hasMyData && (
              <div className="mt-3 rounded-lg border border-line bg-washi/60 px-3 py-2">
                <div className="text-[11px] text-muted">Il tuo codice</div>
                <div className="mt-0.5 truncate font-mono text-xs text-ink" title={myCode}>
                  {myCode}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!hasMyData}
              onClick={() =>
                copyText(formatPersonalShareText(userName, entries, waterGlasses), 'message')
              }
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-medium text-white whitespace-nowrap hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {copiedMode === 'message' ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>Messaggio copiato</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copia per chat</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!hasMyData}
              onClick={() => copyText(myCode, 'code')}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 text-sm font-medium text-ink whitespace-nowrap hover:bg-washi disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {copiedMode === 'code' ? (
                <>
                  <Check className="h-4 w-4 text-[#2F6F4E]" />
                  <span>Copiato</span>
                </>
              ) : (
                <span>Solo codice</span>
              )}
            </button>
          </div>
        </section>

        {/* Add friend's account */}
        <section className="flex flex-col rounded-xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-1.5 font-display text-base font-semibold text-ink">
                <Users className="h-4 w-4 text-muted" aria-hidden="true" />
                <span>2. Aggiungi i conti degli altri</span>
              </h2>
              <p className="mt-1 text-xs text-muted">
                Incolla il messaggio/codice di chi era al tavolo oppure scrivi i numeri a mano.
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Modalità inserimento amico"
            className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-washi p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={addMode === 'code'}
              onClick={() => {
                setAddMode('code');
                setImportError(null);
              }}
              className={`h-8 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                addMode === 'code' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              Incolla codice
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={addMode === 'manual'}
              onClick={() => {
                setAddMode('manual');
                setImportError(null);
              }}
              className={`h-8 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                addMode === 'manual' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              Inserisci a mano
            </button>
          </div>

          <form onSubmit={handleImportSubmit} noValidate className="mt-3 flex flex-1 flex-col justify-between gap-3">
            {addMode === 'code' ? (
              <div>
                <label htmlFor="friend-code-input" className="sr-only">
                  Codice o messaggio condiviso
                </label>
                <textarea
                  id="friend-code-input"
                  rows={3}
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value);
                    if (importError) setImportError(null);
                  }}
                  placeholder="Incolla qui il messaggio di WhatsApp o il codice T3-..."
                  className="w-full rounded-lg border border-line bg-washi p-3 text-xs text-ink placeholder:text-muted/70 focus:border-ink focus:bg-surface focus:outline-none"
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="col-span-2">
                  <label htmlFor="manual-friend-name" className="block text-[11px] font-medium text-ink">
                    Nome
                  </label>
                  <input
                    id="manual-friend-name"
                    type="text"
                    value={manualName}
                    maxLength={24}
                    onChange={(e) => {
                      setManualName(e.target.value);
                      if (importError) setImportError(null);
                    }}
                    placeholder="Es. Luca"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-washi px-3 text-sm text-ink focus:border-ink focus:bg-surface focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="manual-friend-pieces" className="block text-[11px] font-medium text-ink">
                    Pezzi
                  </label>
                  <input
                    id="manual-friend-pieces"
                    type="number"
                    min={0}
                    max={500}
                    value={manualPieces}
                    onChange={(e) => {
                      setManualPieces(e.target.value);
                      if (importError) setImportError(null);
                    }}
                    placeholder="24"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-washi px-3 text-sm text-ink tabular-nums focus:border-ink focus:bg-surface focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="manual-friend-water" className="block text-[11px] font-medium text-ink">
                    Bicchieri d&apos;acqua
                  </label>
                  <input
                    id="manual-friend-water"
                    type="number"
                    min={0}
                    max={100}
                    value={manualWater}
                    onChange={(e) => {
                      setManualWater(e.target.value);
                      if (importError) setImportError(null);
                    }}
                    placeholder="3"
                    className="mt-1 h-10 w-full rounded-lg border border-line bg-washi px-3 text-sm text-ink tabular-nums focus:border-ink focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>
            )}

            {importError && (
              <p role="alert" className="rounded-lg bg-sushi-soft px-3 py-2 text-xs font-medium text-sushi">
                {importError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-washi text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Aggiungi alla somma</span>
            </button>
          </form>
        </section>
      </div>

      {/* Combined Table Total (shown whenever at least 1 friend added or user has data) */}
      {importedFriends.length > 0 && (
        <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Totale sommato ({combined.people.length} persone)
              </h2>
              <p className="text-xs text-muted tabular-nums">
                {combined.totalPieces} {combined.totalPieces === 1 ? 'pezzo' : 'pezzi'} · {combined.totalWater} {combined.totalWater === 1 ? 'bicchiere' : 'bicchieri'} d&apos;acqua
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                copyText(
                  formatCombinedShareText(userName, entries, waterGlasses, importedFriends),
                  'combined'
                )
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-washi px-3 text-xs font-medium text-ink hover:bg-surface cursor-pointer"
            >
              {copiedMode === 'combined' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2F6F4E]" />
                  <span>Somma copiata</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copia somma</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-muted">Pezzi a confronto</h3>
              {combined.people.map((p) => {
                const pct = Math.round((p.totalPieces / maxPieces) * 100);
                return (
                  <div key={p.id}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="flex min-w-0 items-center gap-2 font-medium text-ink">
                        <span className="truncate">{p.name}</span>
                        {!p.isMe && (
                          <button
                            type="button"
                            onClick={() => onRemoveImportedFriend(p.id)}
                            aria-label={`Rimuovi ${p.name} dalla somma`}
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted hover:bg-washi hover:text-sushi cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </span>
                      <span className="font-display text-sm font-bold text-ink tabular-nums">
                        {p.totalPieces} pz
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-washi">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: p.accentColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Droplets className="h-3.5 w-3.5 text-water" aria-hidden="true" />
                <span>Bicchieri d&apos;acqua</span>
              </h3>
              {combined.people.map((p) => {
                const pct = Math.round((p.waterGlasses / maxWater) * 100);
                return (
                  <div key={`w-${p.id}`}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="truncate font-medium text-ink">{p.name}</span>
                      <span className="font-display text-sm font-bold text-water tabular-nums">
                        {p.waterGlasses}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-water-soft">
                      <div
                        className="h-full rounded-full bg-water transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Personal Category Breakdown */}
      {categories.length > 0 && (
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="font-display text-base font-semibold text-ink">
            Le tue categorie
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
            {categories.map((cat) => {
              const pct = Math.round((cat.totalPieces / maxCatPieces) * 100);
              return (
                <div key={cat.category}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-ink">{cat.category}</span>
                    <span className="text-xs text-muted tabular-nums">
                      {cat.totalPieces} pz
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-washi">
                    <div
                      className="h-full rounded-full bg-ink/80 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Dishes List (Combined when friends imported via code, otherwise personal) */}
      {combinedDishes.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-base font-semibold text-ink">
              {importedFriends.some((f) => f.dishes.length > 0)
                ? 'Piatti mangiati (con codici sommati)'
                : 'I tuoi piatti mangiati'}
            </h2>
          </div>
          <ul className="divide-y divide-line">
            {combinedDishes.map((row) => (
              <li
                key={row.dishKey}
                className="flex items-center justify-between gap-3 px-5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">{row.dishName}</div>
                  <div className="text-xs text-muted">{row.category}</div>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <div className="font-display text-sm font-bold text-ink">{row.totalPieces} pz</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
