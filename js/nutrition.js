// Pure helpers shared by the dashboard and regression tests.
export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function userStorageKey(userId, kind, day = '') {
  return `lockin-v2-${encodeURIComponent(userId)}-${kind}${day ? `-${day}` : ''}`;
}

export function validateFood(values, maximumServings = 1) {
  const name = String(values.name || '').trim();
  if (!name || name.length > 80) throw new Error('Enter a food name of 1–80 characters.');
  const result = { name };
  for (const [field, maximum] of [['calories', 5000], ['protein', 500], ['carbohydrates', 1000], ['fat', 500]]) {
    const raw = values[field];
    const value = Number(raw);
    if (raw === '' || raw === null || raw === undefined || !Number.isFinite(value) || value < 0 || value > maximum * maximumServings) {
      throw new Error(`Enter ${field} between 0 and ${maximum}.`);
    }
    result[field] = Math.round(value * 10) / 10;
  }
  return result;
}

export function nutritionTotals(foods) {
  return foods.reduce((totals, food) => {
    for (const field of Object.keys(totals)) totals[field] = Math.round((totals[field] + Number(food[field] || 0)) * 10) / 10;
    return totals;
  }, { calories: 0, protein: 0, carbohydrates: 0, fat: 0 });
}
