import type {
  DinnerRecord,
  Dish,
  DishCategory,
  ImportedFriend,
  OrderEntry,
  SharedDishSummary,
} from '../types';
import { DISH_CATEGORIES } from '../types';

export interface PersonalTotals {
  totalPieces: number;
  totalServings: number;
  distinctDishes: number;
  waterGlasses: number;
  piecesPerGlass: number | null;
}

export interface CategorySummary {
  category: DishCategory;
  totalPieces: number;
  totalServings: number;
}

export interface DishBreakdownRow {
  dishKey: string;
  dishName: string;
  category: DishCategory;
  piecesPerServing: number;
  totalServings: number;
  totalPieces: number;
}

export interface CustomDishInput {
  name: string;
  category: DishCategory;
  piecesPerServing?: string | number;
  notes?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: {
    name: string;
    category: DishCategory;
    piecesPerServing: number;
    notes?: string;
  };
}

export interface CombinedPersonStat {
  id: string;
  name: string;
  isMe: boolean;
  accentColor: string;
  totalPieces: number;
  totalServings: number;
  waterGlasses: number;
  piecesPerGlass: number | null;
  source?: 'code' | 'manual';
}

const FRIEND_COLORS = ['#2B6CB0', '#2F6F4E', '#6B4C9A', '#A86A1A'];
const SHARE_PREFIX = 'T3-';

export function computePersonalTotals(entries: OrderEntry[], waterGlasses: number): PersonalTotals {
  const totalPieces = entries.reduce((sum, e) => sum + e.servings, 0);
  const distinctDishes = new Set(entries.map((e) => e.dishName.trim().toLowerCase())).size;
  const safeWater = Math.max(0, waterGlasses);
  return {
    totalPieces,
    totalServings: totalPieces,
    distinctDishes,
    waterGlasses: safeWater,
    piecesPerGlass:
      safeWater > 0 && totalPieces > 0 ? Number((totalPieces / safeWater).toFixed(1)) : null,
  };
}

export function countDish(entries: OrderEntry[], dishId: string): number {
  return entries
    .filter((e) => e.dishId === dishId)
    .reduce((sum, e) => sum + e.servings, 0);
}

export function removeOneServing(entries: OrderEntry[], dishId: string): OrderEntry[] {
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (entry.dishId === dishId) {
      if (entry.servings > 1) {
        return entries.map((item, idx) =>
          idx === i ? { ...item, servings: item.servings - 1 } : item
        );
      }
      return entries.filter((_, idx) => idx !== i);
    }
  }
  return entries;
}

export function clampWater(current: number, delta: number): number {
  return Math.max(0, current + delta);
}

export function computeCategoryBreakdown(entries: OrderEntry[]): CategorySummary[] {
  const map = new Map<DishCategory, { pieces: number; servings: number }>();
  for (const e of entries) {
    const prev = map.get(e.category) ?? { pieces: 0, servings: 0 };
    map.set(e.category, {
      pieces: prev.pieces + e.servings,
      servings: prev.servings + e.servings,
    });
  }

  return Array.from(map.entries())
    .map(([category, val]) => ({
      category,
      totalPieces: val.pieces,
      totalServings: val.servings,
    }))
    .sort((a, b) => b.totalPieces - a.totalPieces || b.totalServings - a.totalServings);
}

export function computeDishBreakdown(entries: OrderEntry[]): DishBreakdownRow[] {
  const map = new Map<string, DishBreakdownRow>();

  for (const e of entries) {
    const key = e.dishName.trim().toLowerCase();
    let row = map.get(key);
    if (!row) {
      row = {
        dishKey: key,
        dishName: e.dishName,
        category: e.category,
        piecesPerServing: 1,
        totalServings: 0,
        totalPieces: 0,
      };
      map.set(key, row);
    }
    row.totalServings += e.servings;
    row.totalPieces += e.servings;
  }

  return Array.from(map.values()).sort(
    (a, b) => b.totalPieces - a.totalPieces || a.dishName.localeCompare(b.dishName, 'it')
  );
}

export function computeCombinedDishBreakdown(
  entries: OrderEntry[],
  importedFriends: ImportedFriend[]
): DishBreakdownRow[] {
  const map = new Map<string, DishBreakdownRow>();

  const addItem = (
    dishName: string,
    category: DishCategory,
    servings: number,
    pieces: number
  ) => {
    const key = dishName.trim().toLowerCase();
    let row = map.get(key);
    if (!row) {
      row = {
        dishKey: key,
        dishName,
        category,
        piecesPerServing: 1,
        totalServings: 0,
        totalPieces: 0,
      };
      map.set(key, row);
    }
    row.totalServings += servings;
    row.totalPieces += pieces;
  };

  for (const e of entries) {
    addItem(e.dishName, e.category, e.servings, e.servings);
  }

  for (const f of importedFriends) {
    for (const d of f.dishes) {
      addItem(d.dishName, d.category, d.servings, d.servings);
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.totalPieces - a.totalPieces || a.dishName.localeCompare(b.dishName, 'it')
  );
}

export function computeCombinedStats(
  userName: string,
  entries: OrderEntry[],
  waterGlasses: number,
  importedFriends: ImportedFriend[]
) {
  const myTotals = computePersonalTotals(entries, waterGlasses);
  const myName = userName.trim() || 'Tu';

  const people: CombinedPersonStat[] = [
    {
      id: 'me',
      name: myName,
      isMe: true,
      accentColor: '#C23B22',
      totalPieces: myTotals.totalPieces,
      totalServings: myTotals.totalServings,
      waterGlasses: myTotals.waterGlasses,
      piecesPerGlass: myTotals.piecesPerGlass,
    },
    ...importedFriends.map((f, idx) => ({
      id: f.id,
      name: f.name,
      isMe: false,
      accentColor: FRIEND_COLORS[idx % FRIEND_COLORS.length],
      totalPieces: f.totalPieces,
      totalServings: f.totalServings,
      waterGlasses: f.waterGlasses,
      piecesPerGlass:
        f.waterGlasses > 0 && f.totalPieces > 0
          ? Number((f.totalPieces / f.waterGlasses).toFixed(1))
          : null,
      source: f.source,
    })),
  ];

  const totalPieces = people.reduce((sum, p) => sum + p.totalPieces, 0);
  const totalServings = people.reduce((sum, p) => sum + p.totalServings, 0);
  const totalWater = people.reduce((sum, p) => sum + p.waterGlasses, 0);

  return { people, totalPieces, totalServings, totalWater };
}

export function validateCustomDish(
  input: CustomDishInput,
  existingDishes: Dish[]
): ValidationResult {
  const trimmedName = input.name.trim();
  if (!trimmedName) {
    return { valid: false, error: 'Inserisci il nome del piatto.' };
  }
  if (trimmedName.length < 2) {
    return { valid: false, error: 'Il nome deve avere almeno 2 caratteri.' };
  }
  if (trimmedName.length > 60) {
    return { valid: false, error: 'Il nome può avere al massimo 60 caratteri.' };
  }

  const normalizedDuplicate = existingDishes.some(
    (d) => d.name.trim().toLowerCase() === trimmedName.toLowerCase()
  );
  if (normalizedDuplicate) {
    return { valid: false, error: 'Esiste già un piatto con questo nome.' };
  }

  const cleanNotes = input.notes?.trim() ? input.notes.trim().slice(0, 120) : undefined;

  return {
    valid: true,
    sanitized: {
      name: trimmedName,
      category: input.category,
      piecesPerServing: 1,
      notes: cleanNotes,
    },
  };
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64url: string): string {
  const normalized = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

interface SharePayloadV1 {
  v: 1;
  n: string;
  p: number;
  s: number;
  w: number;
  d: Array<[string, number, number, number]>; // [name, categoryIndex, piecesPerServing, servings]
}

export function encodeShareCode(
  userName: string,
  entries: OrderEntry[],
  waterGlasses: number
): string {
  const totals = computePersonalTotals(entries, waterGlasses);
  const breakdown = computeDishBreakdown(entries);

  const payload: SharePayloadV1 = {
    v: 1,
    n: (userName.trim() || 'Amico').slice(0, 24),
    p: totals.totalPieces,
    s: totals.totalServings,
    w: totals.waterGlasses,
    d: breakdown.map((b) => {
      const catIdx = Math.max(0, DISH_CATEGORIES.indexOf(b.category));
      return [b.dishName.slice(0, 60), catIdx, 1, b.totalPieces];
    }),
  };

  return `${SHARE_PREFIX}${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeShareCode(
  rawInput: string
): { valid: true; friend: ImportedFriend } | { valid: false; error: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Incolla il codice inviato dal tuo amico.' };
  }

  // Allow pasting a full WhatsApp message that contains the T3-... code inside
  const match = trimmed.match(/T3-[A-Za-z0-9\-_]+/);
  if (!match) {
    return {
      valid: false,
      error: 'Codice non riconosciuto. Deve iniziare con "T3-".',
    };
  }

  try {
    const encoded = match[0].slice(SHARE_PREFIX.length);
    const json = fromBase64Url(encoded);
    const parsed = JSON.parse(json) as Partial<SharePayloadV1>;

    if (
      parsed.v !== 1 ||
      typeof parsed.n !== 'string' ||
      !parsed.n.trim() ||
      typeof parsed.p !== 'number' ||
      typeof parsed.s !== 'number' ||
      typeof parsed.w !== 'number' ||
      !Number.isFinite(parsed.p) ||
      !Number.isFinite(parsed.s) ||
      !Number.isFinite(parsed.w) ||
      parsed.p < 0 ||
      parsed.s < 0 ||
      parsed.w < 0
    ) {
      return { valid: false, error: 'Il codice sembra incompleto o danneggiato.' };
    }

    const dishes: SharedDishSummary[] = [];
    if (Array.isArray(parsed.d)) {
      for (const item of parsed.d) {
        if (!Array.isArray(item) || item.length < 4) continue;
        const [dName, catIdx, pps, serv] = item;
        if (
          typeof dName !== 'string' ||
          typeof catIdx !== 'number' ||
          typeof pps !== 'number' ||
          typeof serv !== 'number' ||
          pps < 1 ||
          serv < 1
        ) {
          continue;
        }
        const safeCat = DISH_CATEGORIES[catIdx] ?? 'Uramaki';
        dishes.push({
          dishName: dName.trim().slice(0, 60),
          category: safeCat,
          piecesPerServing: 1,
          servings: Math.round(serv),
          pieces: Math.round(serv),
        });
      }
    }

    return {
      valid: true,
      friend: {
        id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: parsed.n.trim().slice(0, 24),
        totalPieces: Math.round(parsed.p),
        totalServings: Math.round(parsed.p),
        waterGlasses: Math.round(parsed.w),
        dishes,
        source: 'code',
      },
    };
  } catch {
    return { valid: false, error: 'Impossibile leggere questo codice. Controlla di averlo copiato tutto.' };
  }
}

export function validateManualFriend(input: {
  name: string;
  pieces: string | number;
  servings?: string | number;
  water: string | number;
}): { valid: true; friend: ImportedFriend } | { valid: false; error: string } {
  const name = input.name.trim();
  if (!name) {
    return { valid: false, error: 'Inserisci il nome del tuo amico.' };
  }
  const pieces = Number(input.pieces);
  const water = Number(input.water || 0);
  const servings = input.servings !== undefined && String(input.servings).trim() !== ''
    ? Number(input.servings)
    : 0;

  if (!Number.isInteger(pieces) || pieces < 0 || pieces > 500) {
    return { valid: false, error: 'I pezzi devono essere un numero intero tra 0 e 500.' };
  }
  if (!Number.isInteger(water) || water < 0 || water > 100) {
    return { valid: false, error: 'I bicchieri d\'acqua devono essere tra 0 e 100.' };
  }
  if (!Number.isInteger(servings) || servings < 0 || servings > 200) {
    return { valid: false, error: 'I piatti devono essere un numero intero valido.' };
  }
  if (pieces === 0 && water === 0) {
    return { valid: false, error: 'Inserisci almeno un pezzo o un bicchiere d\'acqua.' };
  }

  return {
    valid: true,
    friend: {
      id: `man-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.slice(0, 24),
      totalPieces: pieces,
      totalServings: pieces,
      waterGlasses: water,
      dishes: [],
      source: 'manual',
    },
  };
}

export function buildDinnerRecord(
  restaurantName: string,
  userName: string,
  entries: OrderEntry[],
  waterGlasses: number,
  importedFriends: ImportedFriend[],
  nowIso: string = new Date().toISOString()
): DinnerRecord {
  const my = computePersonalTotals(entries, waterGlasses);
  const combined = computeCombinedStats(userName, entries, waterGlasses, importedFriends);

  return {
    id: `dinner-${Date.now()}`,
    restaurantName: restaurantName.trim() || 'Serata Sushi',
    dateIso: nowIso,
    userName: userName.trim() || 'Tu',
    myPieces: my.totalPieces,
    myServings: my.totalServings,
    myWater: my.waterGlasses,
    entries: [...entries],
    importedFriends: importedFriends.map((f) => ({ ...f })),
    totalPieces: combined.totalPieces,
    totalServings: combined.totalServings,
    totalWater: combined.totalWater,
  };
}

export function formatPersonalShareText(
  userName: string,
  entries: OrderEntry[],
  waterGlasses: number
): string {
  const totals = computePersonalTotals(entries, waterGlasses);
  const dishes = computeDishBreakdown(entries);
  const code = encodeShareCode(userName, entries, waterGlasses);
  const displayName = userName.trim() || 'Il mio conto';

  const lines: string[] = [
    `Sushi — ${displayName}`,
    `${totals.totalPieces} pz · ${totals.waterGlasses} ${totals.waterGlasses === 1 ? 'bicchiere' : 'bicchieri'} d'acqua`,
  ];

  if (dishes.length > 0) {
    lines.push('', 'Pezzi per prodotto:');
    for (const d of dishes) {
      lines.push(`- ${d.dishName}: ${d.totalPieces} pz`);
    }
  }

  lines.push('', `Codice per la somma:\n${code}`);
  return lines.join('\n');
}

export function formatCombinedShareText(
  userName: string,
  entries: OrderEntry[],
  waterGlasses: number,
  importedFriends: ImportedFriend[]
): string {
  const combined = computeCombinedStats(userName, entries, waterGlasses, importedFriends);
  const lines: string[] = [
    'Somma tavolo sushi',
    `Totale: ${combined.totalPieces} pz · ${combined.totalWater} ${combined.totalWater === 1 ? 'bicchiere' : 'bicchieri'} d'acqua`,
    '',
  ];
  for (const p of combined.people) {
    lines.push(`- ${p.name}: ${p.totalPieces} pz · ${p.waterGlasses} ${p.waterGlasses === 1 ? 'bicchiere' : 'bicchieri'} d'acqua`);
  }
  return lines.join('\n');
}

export function filterDishes(
  dishes: Dish[],
  query: string,
  category: DishCategory | 'Tutti' | 'Personalizzati'
): Dish[] {
  const q = query.trim().toLowerCase();
  return dishes.filter((d) => {
    if (category === 'Personalizzati' && !d.isCustom) return false;
    if (category !== 'Tutti' && category !== 'Personalizzati' && d.category !== category) {
      return false;
    }
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      (d.notes?.toLowerCase().includes(q) ?? false)
    );
  });
}
