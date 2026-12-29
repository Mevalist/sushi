import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

interface SaveDinnerModalProps {
  open: boolean;
  totalPieces: number;
  totalWater: number;
  onClose: () => void;
  onConfirm: (restaurantName: string) => void;
}

export function SaveDinnerModal({
  open,
  totalPieces,
  totalWater,
  onClose,
  onConfirm,
}: SaveDinnerModalProps) {
  const [restaurantName, setRestaurantName] = useState('');

  useEffect(() => {
    if (open) setRestaurantName('');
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
    onConfirm(restaurantName.trim() || 'Serata Sushi');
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
        aria-labelledby="save-dinner-title"
        className="w-full max-w-md rounded-t-2xl border border-line bg-surface p-5 shadow-xl sm:rounded-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="save-dinner-title" className="font-display text-lg font-bold text-ink">
              Salva serata nello storico
            </h2>
            <p className="mt-0.5 text-xs text-muted tabular-nums">
              {totalPieces} pezzi · {totalWater} bicchieri d&apos;acqua verranno archiviati e il tavolo tornerà a zero.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra salvataggio"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-washi hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="restaurant-name" className="block text-xs font-medium text-ink">
              Nome ristorante (opzionale)
            </label>
            <input
              id="restaurant-name"
              type="text"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              placeholder="Es. Sakura, Koyo, All You Can Eat centro..."
              maxLength={60}
              className="mt-1.5 h-11 w-full rounded-lg border border-line bg-washi px-3 text-sm text-ink placeholder:text-muted/70 focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>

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
              Salva e azzera
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
