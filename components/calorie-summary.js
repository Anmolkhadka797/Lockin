import { clampPercentage, createCard, formatNumber } from "./component-utils.js";

export function renderCalorieSummary(calories) {
  const card = createCard("calorie-card", "Daily energy", "◒");
  const consumed = Math.max(0, calories?.consumed ?? 0);
  const goal = Math.max(0, calories?.goal ?? 0);
  const remaining = Math.max(0, goal - consumed);
  const progress = clampPercentage(consumed, goal);

  card.querySelector(".card-header").insertAdjacentHTML("beforeend", `<span class="card-kicker">${progress}% fueled</span>`);
  card.insertAdjacentHTML("beforeend", `
    <div class="calorie-layout calorie-layout--avatar">
      <div class="avatar-stage">
        <div class="energy-orbit" aria-hidden="true"></div>
        <div class="energy-avatar" style="--fill-level: ${progress}%" role="img" aria-label="Energy avatar filled to ${progress}% of your daily calorie target">
          <span class="energy-avatar__fill" aria-hidden="true"></span>
        </div>
        <div class="avatar-level"><strong>${progress}%</strong><span>daily fuel</span></div>
      </div>
      <div class="calorie-details">
        <p class="card-kicker">${consumed > goal ? 'Above daily target' : 'Remaining for this day'}</p>
        <div class="calorie-remaining"><strong>${formatNumber(consumed > goal ? consumed - goal : remaining)}</strong><span class="muted">kilocalories</span></div>
        <div class="calorie-stats">
          <div class="calorie-stat"><span>Daily goal</span><strong>${formatNumber(goal)}</strong></div>
          <div class="calorie-stat"><span>Consumed</span><strong>${formatNumber(consumed)}</strong></div>
        </div>
        <form class="calorie-log-form" data-calorie-log-form>
          <label for="calories-eaten">Add calories eaten</label>
          <div class="calorie-log-form__controls">
            <input id="calories-eaten" name="calories" type="number" min="1" max="5000" step="1" inputmode="numeric" placeholder="e.g. 420" required>
            <button type="submit">Fuel avatar</button>
          </div>
          <p class="calorie-form-message" data-calorie-message aria-live="polite"></p>
        </form>
      </div>
    </div>`);
  return card;
}
