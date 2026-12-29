export type DishCategory =
  | 'Nigiri'
  | 'Uramaki'
  | 'Hosomaki'
  | 'Sashimi'
  | 'Temaki'
  | 'Gunkan'
  | 'Tartare'
  | 'Caldi'
  | 'Riso e Noodles'
  | 'Dolci';

export const DISH_CATEGORIES: DishCategory[] = [
  'Nigiri',
  'Uramaki',
  'Hosomaki',
  'Sashimi',
  'Temaki',
  'Gunkan',
  'Tartare',
  'Caldi',
  'Riso e Noodles',
  'Dolci',
];

export type TabId = 'tavolo' | 'menu' | 'riepilogo' | 'storico';

export interface Dish {
  id: string;
  name: string;
  category: DishCategory;
  piecesPerServing: number;
  isCustom?: boolean;
  notes?: string;
}

export interface OrderEntry {
  id: string;
  dishId: string;
  dishName: string;
  category: DishCategory;
  piecesPerServing: number;
  servings: number;
  timestamp: number;
}

export interface SharedDishSummary {
  dishName: string;
  category: DishCategory;
  piecesPerServing: number;
  servings: number;
  pieces: number;
}

export interface ImportedFriend {
  id: string;
  name: string;
  totalPieces: number;
  totalServings: number;
  waterGlasses: number;
  dishes: SharedDishSummary[];
  source: 'code' | 'manual';
}

export interface DinnerRecord {
  id: string;
  restaurantName: string;
  dateIso: string;
  userName: string;
  myPieces: number;
  myServings: number;
  myWater: number;
  entries: OrderEntry[];
  importedFriends: ImportedFriend[];
  totalPieces: number;
  totalServings: number;
  totalWater: number;
}

export interface AppState {
  userName: string;
  waterGlasses: number;
  dishes: Dish[];
  entries: OrderEntry[];
  importedFriends: ImportedFriend[];
  history: DinnerRecord[];
}
