import assert from 'node:assert/strict';
import { localDay, nutritionTotals, userStorageKey, validateFood } from '../js/nutrition.js';
const food = { name: 'Rice', calories: 205, protein: 4.3, carbohydrates: 44.5, fat: .4 };
assert.equal(validateFood(food).name, 'Rice');
for (const field of ['calories', 'protein', 'carbohydrates', 'fat']) {
  for (const invalid of [-1, '', null, Infinity]) assert.throws(() => validateFood({ ...food, [field]: invalid }));
}
assert.throws(() => validateFood({ ...food, calories: 5001 }));
assert.deepEqual(nutritionTotals([]), { calories: 0, protein: 0, carbohydrates: 0, fat: 0 });
assert.equal(nutritionTotals([food, food]).calories, 410);
assert.equal(nutritionTotals([food, food]).protein, 8.6);
assert.notEqual(userStorageKey('a', 'goal'), userStorageKey('b', 'goal'));
assert.notEqual(userStorageKey('a', 'nutrition', '2026-09-14'), userStorageKey('a', 'nutrition', '2026-09-15'));
assert.equal(localDay(new Date(2026, 8, 15, 0, 1)), '2026-09-15');
console.log('24 nutrition checks passed.');
