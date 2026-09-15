import { createCard, formatNumber } from "./component-utils.js";

export function renderFoodLog(foods) {
  const card = createCard("food-card", "Food journal", "◇");
  card.id = "food-log";
  const addButton = document.createElement("button");
  addButton.className = "card-link card-link--button";
  addButton.type = "button";
  addButton.dataset.openFoodDialog = "";
  addButton.textContent = "+ Add food";
  card.querySelector(".card-header").append(addButton);

  if (!foods?.length) {
    card.insertAdjacentHTML("beforeend", '<div class="empty-state">No meals logged yet. Use “Add food” to begin.</div>');
    return card;
  }

  const list = document.createElement("div");
  list.className = "item-list";
  foods.forEach((food) => {
    const item = document.createElement("article");
    item.className = "list-item";

    const main = document.createElement("div");
    main.className = "list-item__main";
    const badge = document.createElement("span");
    badge.className = "item-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.textContent = food.meal.charAt(0);
    const description = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = food.name;
    const details = document.createElement("small");
    details.textContent = `${food.meal} · ${food.servings ?? 1} serving · ${Math.round(food.protein * 10) / 10}g protein`;
    description.append(name, details);
    main.append(badge, description);

    const actions = document.createElement("div");
    actions.className = "item-actions";
    const calories = document.createElement("strong");
    calories.className = "item-value";
    calories.textContent = `${formatNumber(Math.round(food.calories))} kcal`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-food";
    remove.dataset.removeFoodId = food.id;
    remove.setAttribute("aria-label", `Remove ${food.name}`);
    remove.textContent = "×";
    actions.append(calories, remove);
    item.append(main, actions);
    list.append(item);
  });
  card.append(list);
  return card;
}
