import { clampPercentage, createCard } from "./component-utils.js";

const macroDetails = {
  protein: { label: "Protein", color: "#ff6b25" },
  carbohydrates: { label: "Carbohydrates", color: "#f6b84b" },
  fat: { label: "Fat", color: "#64c7b7" },
};

export function renderMacroSummary(macros) {
  const card = createCard("macro-card", "Macro balance", "≋");
  const list = document.createElement("div");
  list.className = "macro-list";

  Object.entries(macroDetails).forEach(([key, details]) => {
    const macro = macros?.[key] ?? { consumed: 0, goal: 0 };
    const progress = clampPercentage(macro.consumed, macro.goal);
    const row = document.createElement("div");
    row.className = "macro-row";
    row.innerHTML = `<div class="macro-row__meta"><strong>${details.label}</strong><span>${macro.consumed}g / ${macro.goal}g</span></div>
      <div class="progress-track" role="progressbar" aria-label="${details.label}" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><span style="--progress: ${progress}%; --bar-color: ${details.color}"></span></div>`;
    list.append(row);
  });

  card.append(list);
  return card;
}
