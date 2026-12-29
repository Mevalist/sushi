import { useEffect, useState } from 'react';
import type { AppState, Dish, DishCategory, ImportedFriend, OrderEntry, TabId } from './types';
import { loadAppState, saveAppState } from './utils/storage';
import {
  buildDinnerRecord,
  clampWater,
  computeCombinedStats,
  removeOneServing,
} from './utils/sushiLogic';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { TavoloView } from './components/TavoloView';
import { MenuView } from './components/MenuView';
import { RiepilogoView } from './components/RiepilogoView';
import { StoricoView } from './components/StoricoView';
import { AddDishModal } from './components/AddDishModal';
import { SaveDinnerModal } from './components/SaveDinnerModal';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('tavolo');
  const [isAddDishOpen, setIsAddDishOpen] = useState(false);
  const [isSaveDinnerOpen, setIsSaveDinnerOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => setFeedbackMessage(null), 2000);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  const combinedTotals = computeCombinedStats(
    state.userName,
    state.entries,
    state.waterGlasses,
    state.importedFriends
  );

  const handleRenameUser = (name: string) => {
    setState((prev) => ({ ...prev, userName: name }));
  };

  const handleWaterChange = (delta: number) => {
    setState((prev) => ({
      ...prev,
      waterGlasses: clampWater(prev.waterGlasses, delta),
    }));
  };

  const handleAddDishOrder = (dish: Dish) => {
    const newEntry: OrderEntry = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dishId: dish.id,
      dishName: dish.name,
      category: dish.category,
      piecesPerServing: 1,
      servings: 1,
      timestamp: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      entries: [...prev.entries, newEntry],
    }));
    setFeedbackMessage(`+1 pz (${dish.name})`);
  };

  const handleRemoveDishOrder = (dishId: string) => {
    setState((prev) => ({
      ...prev,
      entries: removeOneServing(prev.entries, dishId),
    }));
  };

  const handleDeleteEntry = (entryId: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== entryId),
    }));
  };

  const handleCreateCustomDish = (
    data: { name: string; category: DishCategory; piecesPerServing: number; notes?: string },
    logImmediately: boolean
  ) => {
    const newDish: Dish = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: data.name,
      category: data.category,
      piecesPerServing: 1,
      isCustom: true,
      notes: data.notes,
    };

    setState((prev) => {
      const nextEntries = logImmediately
        ? [
            ...prev.entries,
            {
              id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              dishId: newDish.id,
              dishName: newDish.name,
              category: newDish.category,
              piecesPerServing: 1,
              servings: 1,
              timestamp: Date.now(),
            },
          ]
        : prev.entries;

      return {
        ...prev,
        dishes: [newDish, ...prev.dishes],
        entries: nextEntries,
      };
    });

    setFeedbackMessage(
      logImmediately
        ? `Aggiunto "${newDish.name}" al menu e al tuo conto`
        : `Aggiunto "${newDish.name}" al menu`
    );
  };

  const handleDeleteCustomDish = (dishId: string) => {
    setState((prev) => ({
      ...prev,
      dishes: prev.dishes.filter((d) => d.id !== dishId),
    }));
    setFeedbackMessage('Piatto personalizzato rimosso');
  };

  const handleImportFriend = (friend: ImportedFriend) => {
    setState((prev) => ({
      ...prev,
      importedFriends: [...prev.importedFriends, friend],
    }));
    setFeedbackMessage(`Aggiunto ${friend.name} (${friend.totalPieces} pz) alla somma`);
  };

  const handleRemoveImportedFriend = (id: string) => {
    setState((prev) => ({
      ...prev,
      importedFriends: prev.importedFriends.filter((f) => f.id !== id),
    }));
  };

  const handleConfirmSaveDinner = (restaurantName: string) => {
    const record = buildDinnerRecord(
      restaurantName,
      state.userName,
      state.entries,
      state.waterGlasses,
      state.importedFriends
    );
    setState((prev) => ({
      ...prev,
      history: [record, ...prev.history],
      entries: [],
      waterGlasses: 0,
      importedFriends: [],
    }));
    setActiveTab('storico');
    setFeedbackMessage(`Serata "${record.restaurantName}" salvata nello storico`);
  };

  const handleDeleteDinner = (id: string) => {
    setState((prev) => ({
      ...prev,
      history: prev.history.filter((h) => h.id !== id),
    }));
  };

  return (
    <div className="min-h-screen bg-washi text-ink">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddDish={() => setIsAddDishOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-7">
        {activeTab === 'tavolo' && (
          <TavoloView
            userName={state.userName}
            waterGlasses={state.waterGlasses}
            dishes={state.dishes}
            entries={state.entries}
            onRenameUser={handleRenameUser}
            onWaterChange={handleWaterChange}
            onAddDishOrder={handleAddDishOrder}
            onRemoveDishOrder={handleRemoveDishOrder}
            onDeleteEntry={handleDeleteEntry}
            onOpenAddDish={() => setIsAddDishOpen(true)}
          />
        )}

        {activeTab === 'menu' && (
          <MenuView
            dishes={state.dishes}
            onAddDishOrder={handleAddDishOrder}
            onDeleteCustomDish={handleDeleteCustomDish}
            onOpenAddDish={() => setIsAddDishOpen(true)}
          />
        )}

        {activeTab === 'riepilogo' && (
          <RiepilogoView
            userName={state.userName}
            waterGlasses={state.waterGlasses}
            entries={state.entries}
            importedFriends={state.importedFriends}
            onImportFriend={handleImportFriend}
            onRemoveImportedFriend={handleRemoveImportedFriend}
            onOpenSaveDinner={() => setIsSaveDinnerOpen(true)}
          />
        )}

        {activeTab === 'storico' && (
          <StoricoView
            history={state.history}
            onDeleteDinner={handleDeleteDinner}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-[72px] left-1/2 z-40 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-lg bg-ink px-4 py-2.5 text-center text-xs font-medium text-white shadow-lg md:bottom-6"
        >
          {feedbackMessage}
        </div>
      )}

      <AddDishModal
        open={isAddDishOpen}
        dishes={state.dishes}
        onClose={() => setIsAddDishOpen(false)}
        onCreateDish={handleCreateCustomDish}
      />

      <SaveDinnerModal
        open={isSaveDinnerOpen}
        totalPieces={combinedTotals.totalPieces}
        totalWater={combinedTotals.totalWater}
        onClose={() => setIsSaveDinnerOpen(false)}
        onConfirm={handleConfirmSaveDinner}
      />
    </div>
  );
}
