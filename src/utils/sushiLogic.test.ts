import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDinnerRecord,
  clampWater,
  computeCategoryBreakdown,
  computeCombinedDishBreakdown,
  computeCombinedStats,
  computeDishBreakdown,
  computePersonalTotals,
  countDish,
  decodeShareCode,
  encodeShareCode,
  filterDishes,
  formatPersonalShareText,
  removeOneServing,
  validateCustomDish,
  validateManualFriend,
} from './sushiLogic';
import type { Dish, OrderEntry } from '../types';

const entries: OrderEntry[] = [
  {
    id: 'e1',
    dishId: 'nig-salmone',
    dishName: 'Nigiri Salmone',
    category: 'Nigiri',
    piecesPerServing: 1,
    servings: 2,
    timestamp: 1000,
  },
  {
    id: 'e2',
    dishId: 'sash-salmone',
    dishName: 'Sashimi Salmone',
    category: 'Sashimi',
    piecesPerServing: 1,
    servings: 1,
    timestamp: 2000,
  },
];

const dishes: Dish[] = [
  { id: 'nig-salmone', name: 'Nigiri Salmone', category: 'Nigiri', piecesPerServing: 1 },
  {
    id: 'custom-1',
    name: 'Uramaki Pistacchio',
    category: 'Uramaki',
    piecesPerServing: 1,
    isCustom: true,
  },
];

test('computePersonalTotals counts 1 piece per addition, distinct types, and water ratio', () => {
  const totals = computePersonalTotals(entries, 2);
  assert.deepEqual(totals, {
    totalPieces: 3,
    totalServings: 3,
    distinctDishes: 2,
    waterGlasses: 2,
    piecesPerGlass: 1.5,
  });

  assert.equal(computePersonalTotals([], 3).piecesPerGlass, null);
  assert.equal(computePersonalTotals(entries, 0).piecesPerGlass, null);
});

test('removeOneServing and clampWater never drop below zero', () => {
  assert.equal(countDish(entries, 'nig-salmone'), 2);
  const afterOne = removeOneServing(entries, 'nig-salmone');
  assert.equal(countDish(afterOne, 'nig-salmone'), 1);
  const afterTwo = removeOneServing(afterOne, 'nig-salmone');
  assert.equal(countDish(afterTwo, 'nig-salmone'), 0);
  assert.equal(afterTwo.length, 1);

  assert.equal(clampWater(0, -1), 0);
  assert.equal(clampWater(1, 2), 3);
});

test('share code round-trips Italian unicode names and dishes cleanly even inside WhatsApp text', () => {
  const code = encodeShareCode('Nicolò', entries, 4);
  assert.equal(code.startsWith('T3-'), true);

  const shareMessage = formatPersonalShareText('Nicolò', entries, 4);
  const decodedFromMessage = decodeShareCode(shareMessage);
  assert.equal(decodedFromMessage.valid, true);
  if (decodedFromMessage.valid) {
    assert.equal(decodedFromMessage.friend.name, 'Nicolò');
    assert.equal(decodedFromMessage.friend.totalPieces, 3);
    assert.equal(decodedFromMessage.friend.totalServings, 3);
    assert.equal(decodedFromMessage.friend.waterGlasses, 4);
    assert.equal(decodedFromMessage.friend.dishes.length, 2);
    assert.equal(decodedFromMessage.friend.dishes[0].dishName, 'Nigiri Salmone');
    assert.equal(decodedFromMessage.friend.dishes[0].pieces, 2);
  }

  assert.equal(decodeShareCode('ciao mondo').valid, false);
  assert.equal(decodeShareCode('T3-invalid!!!').valid, false);
});

test('computeCombinedStats and computeCombinedDishBreakdown sum personal and friends totals', () => {
  const friendEncoded = decodeShareCode(encodeShareCode('Luca', entries, 1));
  assert.equal(friendEncoded.valid, true);
  if (!friendEncoded.valid) return;

  const manual = validateManualFriend({ name: 'Marco', pieces: '12', water: '3' });
  assert.equal(manual.valid, true);
  if (!manual.valid) return;

  const combined = computeCombinedStats('Riccardo', entries, 2, [
    friendEncoded.friend,
    manual.friend,
  ]);
  assert.equal(combined.totalPieces, 3 + 3 + 12);
  assert.equal(combined.totalServings, 3 + 3 + 12);
  assert.equal(combined.totalWater, 2 + 1 + 3);
  assert.equal(combined.people.length, 3);

  const dishSum = computeCombinedDishBreakdown(entries, [friendEncoded.friend, manual.friend]);
  assert.equal(dishSum[0].dishName, 'Nigiri Salmone');
  assert.equal(dishSum[0].totalPieces, 4);
});

test('validateCustomDish, validateManualFriend, and buildDinnerRecord work accurately', () => {
  assert.equal(validateCustomDish({ name: '', category: 'Uramaki' }, dishes).valid, false);
  assert.equal(validateCustomDish({ name: 'nigiri salmone', category: 'Nigiri' }, dishes).valid, false);
  const okDish = validateCustomDish({ name: 'Roll Speciale', category: 'Uramaki' }, dishes);
  assert.equal(okDish.valid, true);
  assert.equal(okDish.sanitized?.piecesPerServing, 1);

  assert.equal(validateManualFriend({ name: 'Anna', pieces: 0, water: 0 }).valid, false);
  assert.equal(validateManualFriend({ name: '', pieces: 10, water: 2 }).valid, false);

  const cats = computeCategoryBreakdown(entries);
  assert.equal(cats[0].category, 'Nigiri');
  assert.equal(computeDishBreakdown(entries)[0].totalPieces, 2);
  assert.equal(filterDishes(dishes, '', 'Personalizzati').length, 1);

  const record = buildDinnerRecord('Koyo', 'Riccardo', entries, 2, [], '2026-12-29T20:00:00.000Z');
  assert.equal(record.restaurantName, 'Koyo');
  assert.equal(record.myPieces, 3);
  assert.equal(record.totalPieces, 3);
});
