import { validateWorkout, localDate } from '../js/workouts.js';
const valid = { name: 'Running', date: localDate(), durationMinutes: '30', sets: '', reps: '', weightKg: '' };
const assert = (value) => { if (!value) throw new Error('Assertion failed'); };
assert(validateWorkout(valid).durationMinutes === 30);
assert(validateWorkout(valid).sets === null);
assert(validateWorkout({...valid, sets:'3', reps:'10', weightKg:'22.5'}).weightKg === 22.5);
for (const change of [{name:''}, {date:'2026-02-30'}, {date:'9999-01-01'}, {durationMinutes:''}, {durationMinutes:'-1'}, {sets:'1.5'}, {weightKg:'-5'}]) {
  let rejected = false;
  try { validateWorkout({...valid, ...change}); } catch { rejected = true; }
  assert(rejected);
}
print('10 workout validation checks passed');
