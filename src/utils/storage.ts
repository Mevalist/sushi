import { DEFAULT_DISHES } from '../data/defaultMenu';
import type { AppState } from '../types';

const STORAGE_KEY = 'tavolo3_solo_v2';

export function getInitialState(): AppState {
  return {
    userName: '',
    waterGlasses: 0,
    dishes: DEFAULT_DISHES.map((d) => ({ ...d })),
    entries: [],
    importedFriends: [],
    history: [],
  };
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') {
    return getInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;

    return {
      userName: typeof parsed.userName === 'string' ? parsed.userName.slice(0, 24) : '',
      waterGlasses:
        typeof parsed.waterGlasses === 'number' && Number.isFinite(parsed.waterGlasses)
          ? Math.max(0, Math.round(parsed.waterGlasses))
          : 0,
      dishes:
        Array.isArray(parsed.dishes) && parsed.dishes.length > 0
          ? parsed.dishes.map((d) => ({ ...d, piecesPerServing: 1 }))
          : DEFAULT_DISHES.map((d) => ({ ...d })),
      entries: Array.isArray(parsed.entries)
        ? parsed.entries.map((e) => ({ ...e, piecesPerServing: 1 }))
        : [],
      importedFriends: Array.isArray(parsed.importedFriends) ? parsed.importedFriends : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return getInitialState();
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
