export function clampPercentage(value, goal) {
  if (!Number.isFinite(value) || !Number.isFinite(goal) || goal <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((value / goal) * 100)));
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function createCard(className, label, icon) {
  const section = document.createElement("section");
  section.className = `dashboard-card ${className}`;
  section.innerHTML = `<div class="card-header"><div class="card-header__title"><span class="card-icon" aria-hidden="true">${icon}</span><h2>${label}</h2></div></div>`;
  return section;
}
