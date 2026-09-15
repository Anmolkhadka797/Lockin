export function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function validateWorkout(values) {
  if (!values.name?.trim() || values.name.trim().length > 80) throw new Error('Enter an exercise name of 1–80 characters.');
  const date = new Date(`${values.date}T12:00:00`);
  const calendarDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || !Number.isFinite(date.getTime()) || calendarDate !== values.date || values.date > localDate()) throw new Error('Choose a valid workout date, today or earlier.');
  const result = { name: values.name.trim(), date: values.date };
  for (const [field, max, integer] of [['durationMinutes', 1440, false], ['sets', 100, true], ['reps', 1000, true], ['weightKg', 1000, false]]) {
    const raw = values[field];
    const number = Number(raw);
    if (raw === '' && field !== 'durationMinutes') { result[field] = null; continue; }
    if (raw === '' || !Number.isFinite(number) || number < (field === 'durationMinutes' ? 1 : 0) || number > max || (integer && !Number.isInteger(number))) throw new Error(`Check ${field}: enter ${field === 'durationMinutes' ? '1' : '0'}–${max}${integer ? ' as a whole number' : ''}.`);
    result[field] = number;
  }
  return result;
}

export function setupWorkouts({ userId, onChange }) {
  const key = `lockin-workouts-v1-${userId}`;
  let records = [];
  let loadError = '';
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(saved)) throw new Error();
    records = saved.map(item => ({ ...validateWorkout(item), id: String(item.id) }));
  } catch { loadError = 'Saved workout history could not be read. No stored data has been changed.'; }
  const dialog = document.createElement('dialog');
  dialog.className = 'food-dialog';
  dialog.setAttribute('aria-labelledby', 'workout-title');
  dialog.innerHTML = `<div class="dialog-header"><h2 id="workout-title">Log a workout</h2><button type="button" class="dialog-close" aria-label="Close workout form">×</button></div>
    <p class="dialog-helper">Record your training. Strength details are optional; weight is in kilograms.</p>
    <form class="custom-food-form">
      <div class="dialog-field dialog-field--wide"><label for="workout-name">Exercise</label><input id="workout-name" name="name" maxlength="80" required placeholder="Bench press or running"></div>
      <div class="dialog-field"><label for="workout-date">Date</label><input id="workout-date" name="date" type="date" required></div>
      <div class="dialog-field"><label for="workout-duration">Duration (minutes)</label><input id="workout-duration" name="durationMinutes" type="number" min="1" max="1440" step="0.1" required></div>
      <div class="dialog-field"><label for="workout-sets">Sets (optional)</label><input id="workout-sets" name="sets" type="number" min="0" max="100" step="1"></div>
      <div class="dialog-field"><label for="workout-reps">Reps per set (optional)</label><input id="workout-reps" name="reps" type="number" min="0" max="1000" step="1"></div>
      <div class="dialog-field"><label for="workout-weight">Weight (kg, optional)</label><input id="workout-weight" name="weightKg" type="number" min="0" max="1000" step="0.1"></div>
      <p class="dialog-form-error" role="alert"></p><button class="custom-food-submit" type="submit">Save workout</button>
    </form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const error = dialog.querySelector('[role="alert"]');
  const announce = document.createElement('p');
  announce.className = 'sr-only';
  announce.setAttribute('role', 'status');
  document.body.append(announce);
  const publish = () => onChange([...records].sort((a,b) => b.date.localeCompare(a.date)));
  function commit(next) {
    try { localStorage.setItem(key, JSON.stringify(next)); }
    catch { throw new Error('Could not save workouts. Browser storage may be full or blocked.'); }
    records = next;
    publish();
  }
  document.querySelector('[data-demo-action="workout"]').addEventListener('click', () => {
    form.reset();
    form.elements.date.value = localDate();
    form.elements.date.max = localDate();
    error.textContent = loadError;
    dialog.showModal();
    form.elements.name.focus();
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      if (loadError) throw new Error(loadError);
      const entry = validateWorkout(Object.fromEntries(new FormData(form)));
      commit([...records, { ...entry, id: crypto.randomUUID() }]);
      dialog.close();
      announce.textContent = `${entry.name} saved.`;
    } catch (problem) { error.textContent = problem.message; }
  });
  document.querySelector('#dashboard-grid').addEventListener('click', event => {
    const button = event.target.closest('[data-remove-workout]');
    if (!button) return;
    try {
      commit(records.filter(item => item.id !== button.dataset.removeWorkout));
      announce.textContent = 'Workout removed.';
      document.querySelector('[data-demo-action="workout"]').focus();
    } catch (problem) { announce.textContent = problem.message; window.alert(problem.message); }
  });
  publish();
}
