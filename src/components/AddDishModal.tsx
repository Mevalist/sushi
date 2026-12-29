import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { DISH_CATEGORIES, type Dish, type DishCategory } from '../types';
import { validateCustomDish } from '../utils/sushiLogic';

interface AddDishModalProps {
  open: boolean;
  dishes: Dish[];
  onClose: () => void;
  onCreateDish: (
    data: { name: string; category: DishCategory; piecesPerServing: number; notes?: string },
    logImmediately: boolean
  ) => void;
}

export function AddDishModal({
  open,
  dishes,
  onClose,
  onCreateDish,
}: AddDishModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<DishCategory>('Uramaki');
  const [notes, setNotes] = useState('');
  const [logImmediately, setLogImmediately] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setCategory('Uramaki');
      setNotes('');
      setLogImmediately(true);
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = validateCustomDish({ name, category, notes }, dishes);
    if (!res.valid || !res.sanitized) {
      setError(res.error ?? 'Controlla i campi inseriti.');
      return;
    }
    onCreateDish(res.sanitized, logImmediately);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-dish-title"
        className="w-full max-w-md rounded-t-2xl border border-line bg-surface p-5 shadow-xl sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-dish-title" className="font-display text-lg font-bold text-ink">
              Aggiungi nuovo piatto
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Resterà salvato nell&apos;elenco per le prossime serate.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-washi hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor="dish-name" className="block text-xs font-medium text-ink">
              Nome del piatto
            </label>
            <input
              id="dish-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Es. Uramaki Pistacchio e Gambero"
              maxLength={60}
              className="mt-1.5 h-11 w-full rounded-lg border border-line bg-washi px-3 text-sm text-ink placeholder:text-muted/70 focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="dish-category" className="block text-xs font-medium text-ink">
              Categoria
            </label>
            <select
              id="dish-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as DishCategory)}
              className="mt-1.5 h-11 w-full rounded-lg border border-line bg-washi px-3 text-sm text-ink focus:border-ink focus:bg-surface focus:outline-none"
            >
              {DISH_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dish-notes" className="block text-xs font-medium text-ink">
              Note opzionali
            </label>
            <input
              id="dish-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Es. salsa teriyaki, piccante..."
              maxLength={120}
              className="mt-1.5 h-11 w-full rounded-lg border border-line bg-washi px-3 text-sm text-ink placeholder:text-muted/70 focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-ink">
            <input
              type="checkbox"
              checked={logImmediately}
              onChange={(e) => setLogImmediately(e.target.checked)}
              className="h-4 w-4 rounded border-line accent-sushi"
            />
            <span>Aggiungi subito 1 pezzo al mio conto</span>
          </label>

          {error && (
            <p role="alert" className="rounded-lg bg-sushi-soft px-3 py-2 text-xs font-medium text-sushi">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-washi cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="h-11 rounded-lg bg-sushi px-5 text-sm font-medium text-white hover:opacity-90 cursor-pointer"
            >
              Salva piatto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
