import { Plus } from 'lucide-react';
import type { TabId } from '../types';

interface TopBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onOpenAddDish: () => void;
}

const NAV_ITEMS: Array<{ id: TabId; label: string }> = [
  { id: 'tavolo', label: 'Conto' },
  { id: 'menu', label: 'Menu' },
  { id: 'riepilogo', label: 'Somma' },
  { id: 'storico', label: 'Storico' },
];

export function TopBar({ activeTab, onSelectTab, onOpenAddDish }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-[52px] md:h-16 border-b border-line bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('tavolo')}
          className="font-display text-lg font-bold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sushi"
        >
          Tavolo 3
        </button>

        <nav
          aria-label="Navigazione principale"
          className="hidden md:flex h-full items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex h-full items-center text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-sushi ${
                  isActive
                    ? 'text-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-sushi"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenAddDish}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sushi px-3.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sushi"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Piatto</span>
        </button>
      </div>
    </header>
  );
}
