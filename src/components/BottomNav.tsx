import { BarChart3, BookOpen, History, Utensils } from 'lucide-react';
import type { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const ITEMS: Array<{ id: TabId; label: string; Icon: typeof Utensils }> = [
  { id: 'tavolo', label: 'Conto', Icon: Utensils },
  { id: 'menu', label: 'Menu', Icon: BookOpen },
  { id: 'riepilogo', label: 'Somma', Icon: BarChart3 },
  { id: 'storico', label: 'Storico', Icon: History },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navigazione inferiore"
      className="fixed bottom-0 left-0 right-0 z-30 h-[58px] border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-full grid-cols-4">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sushi ${
                isActive ? 'text-sushi' : 'text-muted'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.2 : 1.8} aria-hidden="true" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
