import { createCard, formatNumber } from "./component-utils.js";

export function renderWorkoutList(workouts) {
  const card = createCard("workout-card", "Recent workouts", "↗");
  card.id = "workouts";
  if (!workouts?.length) {
    card.insertAdjacentHTML("beforeend", '<div class="empty-state">No workouts yet. Add one when you finish training.</div>');
    return card;
  }

  const list = document.createElement("div");
  list.className = "item-list";
  workouts.forEach((workout) => {
    const item = document.createElement("article");
    item.className = "list-item";
    const description = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = workout.name;
    const details = document.createElement('small');
    details.textContent = `${workout.date} · ${workout.durationMinutes} min`;
    const strength = document.createElement('small');
    strength.textContent = [workout.sets != null ? `${workout.sets} sets` : '', workout.reps != null ? `${workout.reps} reps` : '', workout.weightKg != null ? `${workout.weightKg} kg` : ''].filter(Boolean).join(' · ');
    description.append(title, details, strength);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-food';
    remove.dataset.removeWorkout = workout.id;
    remove.setAttribute('aria-label', `Remove ${workout.name} on ${workout.date}`);
    remove.textContent = '×';
    item.append(description, remove);
    list.append(item);
  });
  card.append(list);
  return card;
}
