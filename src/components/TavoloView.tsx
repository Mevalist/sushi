import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Droplets, Minus, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { DISH_CATEGORIES, type Dish, type DishCategory, type OrderEntry } from '../types';
import { computePersonalTotals, countDish, filterDishes } from '../utils/sushiLogic';
import { MediaImage } from './MediaImage';

const HERO_IMAGE = '/src/assets/images/sushi_table_hero_1798569130102.jpg';

interface TavoloViewProps {
  userName: string;
  waterGlasses: number;
  dishes: Dish[];
  entries: OrderEntry[];
  onRenameUser: (name: string) => void;
  onWaterChange: (delta: number) => void;
  onAddDishOrder: (dish: Dish) => void;
  onRemoveDishOrder: (dishId: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onOpenAddDish: () => void;
}

export function TavoloView({
  userName,
  waterGlasses,
  dishes,
  entries,
  onRenameUser,
  onWaterChange,
  onAddDishOrder,
  onRemoveDishOrder,
  onDeleteEntry,
  onOpenAddDish,
}: TavoloViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DishCategory | 'Tutti' | 'Personalizzati'>('Tutti');
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(userName);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftName(userName);
  }, [userName]);

  useEffect(() => {
    if (editingName) {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }
  }, [editingName]);

  const totals = useMemo(
    () => computePersonalTotals(entries, waterGlasses),
    [entries, waterGlasses]
  );

  const filteredDishes = useMemo(
    () => filterDishes(dishes, query, category),
    [dishes, query, category]
  );

  const recentEntries = useMemo(() => {
    return [...entries].reverse().slice(0, 8);
  }, [entries]);

  const filterOptions: Array<DishCategory | 'Tutti' | 'Personalizzati'> = [
    'Tutti',
    'Personalizzati',
    ...DISH_CATEGORIES,
  ];

  const commitName = () => {
    onRenameUser(draftName.trim().slice(0, 24));
    setEditingName(false);
  };

  const displayTitle = userName.trim() ? `Conto di ${userName.trim()}` : 'Il mio conto';

  return (
    <div className="space-y-6">
      {/* Personal Counter Hero Card */}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-7">
            <div className="flex items-start justify-between gap-3">
              {editingName ? (
                <div className="flex w-full max-w-sm items-center gap-1.5">
                  <label htmlFor="my-name-input" className="sr-only">
                    Il tuo nome
                  </label>
                  <input
                    id="my-name-input"
                    ref={nameInputRef}
                    type="text"
                    value={draftName}
                    maxLength={24}
                    placeholder="Il tuo nome (es. Riccardo)"
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitName();
                      if (e.key === 'Escape') {
                        setDraftName(userName);
                        setEditingName(false);
                      }
                    }}
                    className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-washi px-3 text-sm font-medium text-ink focus:border-ink focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={commitName}
                    aria-label="Salva il tuo nome"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink text-white hover:opacity-90 cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(userName);
                      setEditingName(false);
                    }}
                    aria-label="Annulla modifica nome"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line text-muted hover:text-ink cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <h1 className="text-balance font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    {displayTitle}
                  </h1>
                  <p className="mt-1 text-sm text-muted">
                    Segna quello che mangi e bevi tu; a fine cena sommate i conti in Somma.
                  </p>
                </div>
              )}

              {!editingName && (
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  aria-label="Imposta o modifica il tuo nome"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors hover:bg-washi hover:text-ink cursor-pointer focus-visible:outline-2 focus-visible:outline-sushi"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4 border-t border-line pt-4">
              <div>
                <div className="font-display text-3xl font-bold text-sushi tabular-nums sm:text-4xl">
                  {totals.totalPieces}
                </div>
                <div className="text-xs text-muted">Pezzi</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-ink tabular-nums sm:text-4xl">
                  {totals.distinctDishes}
                </div>
                <div className="text-xs text-muted">
                  {totals.distinctDishes === 1 ? 'Tipo' : 'Tipi'}
                </div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-water tabular-nums sm:text-4xl">
                  {totals.waterGlasses}
                </div>
                <div className="text-xs text-muted">
                  {totals.waterGlasses === 1 ? 'Bicchiere' : 'Bicchieri'}
                </div>
              </div>
            </div>
          </div>

          <div className="hidden md:block md:col-span-5 relative min-h-[200px] bg-[#ecece7]">
            <MediaImage
              src={HERO_IMAGE}
              alt="Tre nigiri freschi con bicchiere d'acqua in ceramica"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Dedicated Water Glass Counter */}
      <section
        aria-label="Contatore bicchieri d'acqua"
        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3.5 sm:px-5"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-water-soft text-water">
            <Droplets className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-sm font-semibold text-ink">
              Bicchieri d&apos;acqua
            </div>
            <div className="text-xs text-muted tabular-nums">
              {totals.piecesPerGlass !== null
                ? `${totals.piecesPerGlass} pezzi per bicchiere`
                : 'Aggiorna ogni volta che bevi'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={totals.waterGlasses === 0}
            onClick={() => onWaterChange(-1)}
            aria-label="Togli un bicchiere d'acqua"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:bg-washi disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-water"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span
            aria-live="polite"
            className="min-w-[32px] text-center font-display text-2xl font-bold text-water tabular-nums"
          >
            {totals.waterGlasses}
          </span>
          <button
            type="button"
            onClick={() => onWaterChange(1)}
            aria-label="Aggiungi un bicchiere d'acqua"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-water-soft text-water transition-colors hover:bg-water hover:text-white cursor-pointer active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-water"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Quick Order & Recent Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Segna un piatto
              </h2>
              <p className="text-xs text-muted">
                Tocca + per aggiungere 1 pezzo
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAddDish}
              className="text-sm font-medium text-sushi hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sushi"
            >
              Non c&apos;è? Aggiungi piatto
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <label htmlFor="tavolo-search" className="sr-only">
              Cerca piatto nel menu
            </label>
            <input
              id="tavolo-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cerca nigiri, uramaki, sashimi, gyoza..."
              className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-muted/80 focus:border-ink focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Svuota ricerca"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category segmented filter bar */}
          <div
            role="tablist"
            aria-label="Categorie piatti"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0"
          >
            {filterOptions.map((opt) => {
              const selected = category === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCategory(opt)}
                  className={`h-9 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sushi ${
                    selected
                      ? 'bg-ink text-white'
                      : 'border border-line bg-surface text-muted hover:text-ink'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Dish Rows */}
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            {filteredDishes.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                <p className="text-sm font-medium text-ink">Nessun piatto trovato</p>
                <p className="mt-1 text-xs text-muted">
                  Prova un altro termine oppure aggiungilo al menu personalizzato.
                </p>
                <button
                  type="button"
                  onClick={onOpenAddDish}
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-sushi px-4 text-sm font-medium text-white hover:opacity-90 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Aggiungi nuovo piatto</span>
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {filteredDishes.map((dish) => {
                  const qty = countDish(entries, dish.id);
                  return (
                    <li
                      key={dish.id}
                      className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-washi/60"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-ink">
                          {dish.name}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                          <span>{dish.category}</span>
                          {dish.isCustom && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-sushi font-medium">Aggiunto da te</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {qty > 0 && (
                          <button
                            type="button"
                            onClick={() => onRemoveDishOrder(dish.id)}
                            aria-label={`Rimuovi ${dish.name}`}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:bg-washi active:scale-[0.96] cursor-pointer focus-visible:outline-2 focus-visible:outline-sushi"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                        )}
                        <span
                          aria-live="polite"
                          className={`min-w-[26px] text-center font-display text-sm font-bold tabular-nums ${
                            qty > 0 ? 'text-ink' : 'text-muted/40'
                          }`}
                        >
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddDishOrder(dish)}
                          aria-label={`Aggiungi ${dish.name}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-sushi-soft text-sushi transition-colors hover:bg-sushi hover:text-white active:scale-[0.96] cursor-pointer focus-visible:outline-2 focus-visible:outline-sushi"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Recent Additions Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold text-ink">Ultime aggiunte</h2>
            <span className="text-xs text-muted tabular-nums">
              {entries.length} {entries.length === 1 ? 'pezzo' : 'pezzi'}
            </span>
          </div>

          <div className="rounded-xl border border-line bg-surface">
            {recentEntries.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm font-medium text-ink">Nessun pezzo ancora</p>
                <p className="mt-1 text-xs text-muted">
                  Appena aggiungi il primo pezzo comparirà qui con il tasto per annullarlo.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {recentEntries.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-ink">
                          {entry.dishName}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                          <span>{entry.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">+1 pz</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={`Annulla ${entry.dishName}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-washi hover:text-sushi cursor-pointer focus-visible:outline-2 focus-visible:outline-sushi"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
