import { useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { DISH_CATEGORIES, type Dish, type DishCategory } from '../types';
import { filterDishes } from '../utils/sushiLogic';
import { MediaImage } from './MediaImage';

const URAMAKI_IMAGE = '/src/assets/images/sushi_uramaki_card_1798569129640.jpg';
const SASHIMI_IMAGE = '/src/assets/images/sushi_sashimi_card_1798569129911.jpg';

interface MenuViewProps {
  dishes: Dish[];
  onAddDishOrder: (dish: Dish) => void;
  onDeleteCustomDish: (dishId: string) => void;
  onOpenAddDish: () => void;
}

export function MenuView({
  dishes,
  onAddDishOrder,
  onDeleteCustomDish,
  onOpenAddDish,
}: MenuViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DishCategory | 'Tutti' | 'Personalizzati'>('Tutti');

  const customCount = useMemo(() => dishes.filter((d) => d.isCustom).length, [dishes]);
  const filteredDishes = useMemo(
    () => filterDishes(dishes, query, category),
    [dishes, query, category]
  );

  const filterOptions: Array<DishCategory | 'Tutti' | 'Personalizzati'> = [
    'Tutti',
    'Personalizzati',
    ...DISH_CATEGORIES,
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Menu e piatti
          </h1>
          <p className="mt-1 text-sm text-muted tabular-nums">
            {dishes.length} piatti disponibili · {customCount} aggiunti da te
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddDish}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-sushi px-4 text-sm font-medium text-white whitespace-nowrap hover:opacity-90 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sushi"
        >
          <Plus className="h-4 w-4" />
          <span>Nuovo piatto</span>
        </button>
      </div>

      {/* Editorial Featured Category Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setCategory('Uramaki')}
          className="group flex items-stretch overflow-hidden rounded-xl border border-line bg-surface text-left transition-colors hover:border-ink/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-sushi"
        >
          <div className="h-24 w-32 shrink-0 overflow-hidden bg-[#ecece7] sm:h-28 sm:w-36">
            <MediaImage
              src={URAMAKI_IMAGE}
              alt="Uramaki salmone e avocado"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col justify-center px-4 py-3">
            <span className="font-display text-base font-semibold text-ink">Uramaki</span>
            <span className="mt-0.5 text-xs text-muted">
              Filtra i roll uramaki o aggiungi le specialità del locale
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setCategory('Sashimi')}
          className="group flex items-stretch overflow-hidden rounded-xl border border-line bg-surface text-left transition-colors hover:border-ink/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-sushi"
        >
          <div className="h-24 w-32 shrink-0 overflow-hidden bg-[#ecece7] sm:h-28 sm:w-36">
            <MediaImage
              src={SASHIMI_IMAGE}
              alt="Sashimi fresco di salmone e ricciola"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col justify-center px-4 py-3">
            <span className="font-display text-base font-semibold text-ink">Sashimi</span>
            <span className="mt-0.5 text-xs text-muted">
              Filtra i tagli freschi di salmone, tonno e ricciola
            </span>
          </div>
        </button>
      </div>

      {/* Search + Category Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <label htmlFor="menu-search" className="sr-only">
            Cerca nel menu completo
          </label>
          <input
            id="menu-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cerca per nome, categoria o nota..."
            className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-muted/80 focus:border-ink focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Svuota ricerca menu"
              className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filtra menu per categoria"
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
      </div>

      {/* Catalog Grid */}
      {filteredDishes.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-12 text-center">
          <p className="text-sm font-medium text-ink">
            {category === 'Personalizzati'
              ? 'Non hai ancora aggiunto piatti personalizzati'
              : 'Nessun piatto corrisponde alla ricerca'}
          </p>
          <p className="mt-1 text-xs text-muted">
            Se il ristorante ha un piatto fuori elenco, crealo qui e resterà salvato sul tuo telefono.
          </p>
          <button
            type="button"
            onClick={onOpenAddDish}
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-sushi px-4 text-sm font-medium text-white hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Aggiungi piatto</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDishes.map((dish) => (
            <article
              key={dish.id}
              className="relative flex flex-col justify-between rounded-xl border border-line bg-surface p-4"
            >
              <div>
                <div className={dish.isCustom ? 'pr-9' : ''}>
                  <h2 className="text-sm font-semibold text-ink">{dish.name}</h2>
                </div>
                {dish.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCustomDish(dish.id)}
                    aria-label={`Elimina piatto personalizzato ${dish.name}`}
                    className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-washi hover:text-sushi cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                  <span>{dish.category}</span>
                  {dish.isCustom && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-sushi font-medium">Personalizzato</span>
                    </>
                  )}
                </div>
                {dish.notes && (
                  <p className="mt-2 text-xs text-muted">{dish.notes}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onAddDishOrder(dish)}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-washi text-xs font-medium text-ink transition-colors hover:border-sushi hover:bg-sushi-soft hover:text-sushi cursor-pointer active:scale-[0.98]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Aggiungi 1 pezzo</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
