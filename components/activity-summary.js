import { clampPercentage, createCard, formatNumber } from "./component-utils.js";

export function renderActivitySummary(steps) {
  const card = createCard("activity-card", "Daily activity", "↟");
  const current = Math.max(0, steps?.current ?? 0);
  const goal = Math.max(0, steps?.goal ?? 0);
  const progress = clampPercentage(current, goal);
  const estimatedDistance = (current * 0.0008).toFixed(1);

  card.insertAdjacentHTML("beforeend", `<div class="steps-ring" style="--progress: ${progress * 3.6}deg" role="img" aria-label="${progress}% of step goal completed">
    <div><strong>${formatNumber(current)}</strong><span>of ${formatNumber(goal)} steps</span></div>
  </div>
  <div class="activity-stats"><div><strong>${estimatedDistance}</strong><span>km estimated</span></div><div><strong>${progress}%</strong><span>goal complete</span></div></div>
  <form data-steps-form class="calorie-log-form"><label for="manual-steps">Steps (manual entry)</label><div class="calorie-log-form__controls"><input id="manual-steps" name="steps" type="number" min="0" max="100000" step="1" value="${current}" required><button type="submit">Save</button></div></form>`);
  return card;
}
