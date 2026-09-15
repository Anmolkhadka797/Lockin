import { renderActivitySummary } from "../components/activity-summary.js";
import { renderCalorieSummary } from "../components/calorie-summary.js";
import { renderFoodLog } from "../components/food-log.js";
import { renderMacroSummary } from "../components/macro-summary.js";
import { renderWorkoutList } from "../components/workout-list.js";
import { emptyDashboardData, mockFoodCatalog } from "./mock-data.js";
import { localDay, userStorageKey, validateFood, nutritionTotals } from "./nutrition.js";
import { logout, requireSession } from "./auth.js";
import { setupWorkouts } from "./workouts.js";

const dashboardGrid = document.querySelector("#dashboard-grid");
const dashboardStatus = document.querySelector("#dashboard-status");
const userName = document.querySelector("[data-user-name]");
const foodDialog = document.querySelector("#food-dialog");
const searchInput = document.querySelector("#food-search");
const searchResults = document.querySelector("#food-search-results");
const customFoodForm = document.querySelector("#custom-food-form");
let todayKey = localDay();
const session = requireSession();
const userKey = session?.user?.id ?? "demo";
let nutritionStorageKey = userStorageKey(userKey, 'nutrition', todayKey);
const customFoodsStorageKey = `lockin-demo-custom-foods-${userKey}`;
const goalStorageKey = userStorageKey(userKey, 'goal');
let dashboardData = structuredClone(emptyDashboardData);
let customFoods = loadArray(customFoodsStorageKey);

if (session?.user) dashboardData.user = { ...dashboardData.user, ...session.user };

function loadArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function loadSavedDashboardState() {
  dashboardData.foods = [];
  dashboardData.steps.current = 0;
  try {
    const state = JSON.parse(localStorage.getItem(nutritionStorageKey));
    if (state && !Array.isArray(state.foods)) throw new Error('Invalid saved food log.');
    if (state?.foods) {
      state.foods.forEach(food => {
        validateFood(food, 2);
        if (!food.id || !['Breakfast', 'Lunch', 'Dinner', 'Snack'].includes(food.meal)) throw new Error('Invalid saved food.');
      });
      dashboardData.foods = state.foods;
      dashboardData.steps.current = Number.isInteger(state.steps) && state.steps >= 0 ? state.steps : 0;
    }
  } catch {
    throw new Error('Saved nutrition could not be read. Your stored data has not been changed.');
  }
  updateTotals();
}

function loadSavedGoal() {
  const savedGoal = Number(localStorage.getItem(goalStorageKey));
  if (Number.isFinite(savedGoal) && savedGoal >= 1200) dashboardData.calories.goal = savedGoal;
}

function persistNutrition() {
  try {
    localStorage.setItem(nutritionStorageKey, JSON.stringify({ foods: dashboardData.foods, steps: dashboardData.steps.current }));
    updateTotals();
    return true;
  } catch {
    loadSavedDashboardState();
    renderDashboard(dashboardData);
    showToast('Could not save. Browser storage may be full or blocked; this change was not kept.');
    return false;
  }
}

function updateTotals() {
  const totals = nutritionTotals(dashboardData.foods);
  dashboardData.calories.consumed = totals.calories;
  for (const field of ['protein', 'carbohydrates', 'fat']) dashboardData.macros[field].consumed = totals[field];
}

export function renderDashboard(data) {
  if (!data?.user || !data.calories || !data.macros) throw new Error("Dashboard data is missing required fields.");
  userName.textContent = data.user.firstName;
  dashboardGrid.replaceChildren(
    renderCalorieSummary(data.calories),
    renderMacroSummary(data.macros),
    renderActivitySummary(data.steps),
    renderFoodLog(data.foods),
    renderWorkoutList(data.workouts),
  );
  dashboardStatus.hidden = true;
  dashboardGrid.hidden = false;
}

function showToast(message) {
  document.querySelector(".demo-toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "demo-toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.append(toast);
  window.setTimeout(() => toast.remove(), 4000);
}

function openFoodDialog() {
  if (!foodDialog.open) foodDialog.showModal();
  setFoodTab('search');
  renderFoodSearch(searchInput.value);
  window.setTimeout(() => searchInput.focus(), 0);
}

function setFoodTab(tabName) {
  document.querySelectorAll("[data-food-tab]").forEach((button) => {
    button.setAttribute("aria-selected", String(button.dataset.foodTab === tabName));
    button.tabIndex = button.dataset.foodTab === tabName ? 0 : -1;
  });
  document.querySelector("#food-search-panel").hidden = tabName !== "search";
  document.querySelector("#custom-food-panel").hidden = tabName !== "custom";
  if (tabName === "search") searchInput.focus();
  else customFoodForm.elements.name.focus();
}

function createFoodResult(food) {
  const row = document.createElement("article");
  row.className = "food-result";
  const info = document.createElement("div");
  const name = document.createElement("strong");
  name.textContent = food.name;
  const detail = document.createElement("small");
  detail.textContent = `${food.serving} · ${food.calories} kcal · ${food.protein}g protein`;
  info.append(name, detail);

  const controls = document.createElement("div");
  controls.className = "food-result__controls";
  const serving = document.createElement("select");
  serving.setAttribute("aria-label", `Servings of ${food.name}`);
  serving.dataset.servings = "";
  [[0.5, "½ serving"], [1, "1 serving"], [1.5, "1½ servings"], [2, "2 servings"]].forEach(([value, label]) => serving.add(new Option(label, value, value === 1, value === 1)));
  const meal = document.createElement("select");
  meal.setAttribute("aria-label", `Meal for ${food.name}`);
  meal.dataset.meal = "";
  ["Breakfast", "Lunch", "Dinner", "Snack"].forEach((label) => meal.add(new Option(label, label)));
  const add = document.createElement("button");
  add.type = "button";
  add.dataset.addCatalogFood = food.id;
  add.textContent = "Add";
  controls.append(serving, meal, add);
  row.append(info, controls);
  return row;
}

function renderFoodSearch(query = "") {
  const catalog = [...customFoods, ...mockFoodCatalog];
  const normalized = query.trim().toLowerCase();
  const matches = catalog.filter((food) => food.name.toLowerCase().includes(normalized)).slice(0, 8);
  searchResults.replaceChildren();
  if (!matches.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No food found. Create a custom food instead.";
    searchResults.append(empty);
    return;
  }
  matches.forEach((food) => searchResults.append(createFoodResult(food)));
}

function addFood(food, servings, meal) {
  const scaled = (value) => Math.round(value * servings * 10) / 10;
  const entry = {
    id: globalThis.crypto?.randomUUID?.() ?? `food-${Date.now()}`,
    name: food.name,
    meal,
    servings,
    calories: Math.round(food.calories * servings),
    protein: scaled(food.protein),
    carbohydrates: scaled(food.carbohydrates),
    fat: scaled(food.fat),
  };
  dashboardData.foods.push(entry);
  if (!persistNutrition()) return;
  renderDashboard(dashboardData);
  showToast(`${entry.name} added to ${entry.meal.toLowerCase()}.`);
}

function removeFood(id) {
  const index = dashboardData.foods.findIndex((food) => String(food.id) === String(id));
  if (index < 0) return;
  const [food] = dashboardData.foods.splice(index, 1);
  if (!persistNutrition()) return;
  renderDashboard(dashboardData);
  showToast(`${food.name} removed from this date.`);
  document.querySelector('[data-open-food-dialog]')?.focus();
}

dashboardGrid.addEventListener("submit", (event) => {
  if (!event.target.matches("[data-calorie-log-form]")) return;
  event.preventDefault();
  const input = event.target.elements.calories;
  const caloriesToAdd = Number(input.value);
  if (!Number.isFinite(caloriesToAdd) || caloriesToAdd < 1 || caloriesToAdd > 5000) {
    event.target.querySelector("[data-calorie-message]").textContent = "Enter between 1 and 5,000 calories.";
    input.focus();
    return;
  }
  addFood({ name: 'Quick calorie entry (macros not tracked)', calories: caloriesToAdd, protein: 0, carbohydrates: 0, fat: 0 }, 1, 'Snack');
  document.querySelector("#calories-eaten")?.focus();
});

dashboardGrid.addEventListener("click", (event) => {
  if (event.target.closest("[data-open-food-dialog]")) openFoodDialog();
  const removeButton = event.target.closest("[data-remove-food-id]");
  if (removeButton) removeFood(removeButton.dataset.removeFoodId);
});

document.querySelector("[data-demo-action='food']")?.addEventListener("click", openFoodDialog);
document.querySelector("[data-close-food-dialog]").addEventListener("click", () => foodDialog.close());
document.querySelectorAll("[data-food-tab]").forEach((button) => button.addEventListener("click", () => setFoodTab(button.dataset.foodTab)));
searchInput.addEventListener("input", () => renderFoodSearch(searchInput.value));

searchResults.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-catalog-food]");
  if (!button) return;
  const food = [...customFoods, ...mockFoodCatalog].find((item) => String(item.id) === button.dataset.addCatalogFood);
  const row = button.closest(".food-result");
  addFood(food, Number(row.querySelector("[data-servings]").value), row.querySelector("[data-meal]").value);
  foodDialog.close();
});

customFoodForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(customFoodForm).entries());
  const error = customFoodForm.querySelector("[data-custom-food-error]");
  try { validateFood(values); } catch (problem) {
    error.textContent = problem.message;
    return;
  }
  const customFood = {
    id: globalThis.crypto?.randomUUID?.() ?? `custom-${Date.now()}`,
    name: values.name.trim(),
    serving: "1 custom serving",
    calories: Math.round(Number(values.calories)),
    protein: Number(values.protein),
    carbohydrates: Number(values.carbohydrates),
    fat: Number(values.fat),
  };
  customFoods.unshift(customFood);
  try { localStorage.setItem(customFoodsStorageKey, JSON.stringify(customFoods)); }
  catch { customFoods.shift(); error.textContent = 'Could not save custom food. Check browser storage.'; return; }
  addFood(customFood, 1, values.meal);
  customFoodForm.reset();
  error.textContent = "";
  foodDialog.close();
});

foodDialog.addEventListener("click", (event) => {
  if (event.target === foodDialog) foodDialog.close();
});
document.querySelector("[data-logout]")?.addEventListener("click", logout);

const dayInput = document.querySelector('#log-date');
dayInput.value = todayKey;
dayInput.max = localDay();
dayInput.addEventListener('change', () => {
  if (!dayInput.value || dayInput.value > localDay()) { dayInput.value = todayKey; return; }
  todayKey = dayInput.value;
  nutritionStorageKey = userStorageKey(userKey, 'nutrition', todayKey);
  try { loadSavedDashboardState(); renderDashboard(dashboardData); }
  catch (problem) { dashboardGrid.hidden = true; dashboardStatus.hidden = false; dashboardStatus.textContent = problem.message; }
});
document.querySelector('.food-tabs').addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const tab = event.key === 'Home' ? 'search' : event.key === 'End' ? 'custom' : event.target.dataset.foodTab === 'search' ? 'custom' : 'search';
  setFoodTab(tab);
  document.querySelector(`[data-food-tab="${tab}"]`).focus();
});
dashboardGrid.addEventListener('submit', event => {
  if (!event.target.matches('[data-steps-form]')) return;
  event.preventDefault();
  const value = Number(event.target.elements.steps.value);
  if (!Number.isInteger(value) || value < 0 || value > 100000) return;
  dashboardData.steps.current = value;
  if (persistNutrition()) { renderDashboard(dashboardData); showToast('Steps saved for the selected date.'); }
});

try {
  if (session) {
    loadSavedDashboardState();
    loadSavedGoal();
    renderDashboard(dashboardData);
    renderFoodSearch();
    setupWorkouts({ userId: userKey, onChange: (workouts) => {
      dashboardData.workouts = workouts;
      renderDashboard(dashboardData);
    } });
    const avatar = document.querySelector(".avatar");
    if (avatar && session.user.picture) {
      avatar.textContent = "";
      avatar.style.backgroundImage = `url("${session.user.picture}")`;
      avatar.style.backgroundSize = "cover";
    }
  }
} catch (error) {
  console.error(error);
  dashboardStatus.classList.add("status-message--error");
  dashboardStatus.hidden = false;
  dashboardGrid.hidden = true;
  dashboardStatus.textContent = error.message || "We couldn’t load your dashboard. Refresh the page and try again.";
}
