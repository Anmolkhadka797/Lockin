export const mockDashboardData = Object.freeze({
  user: {
    id: 1,
    firstName: "Alex",
  },
  date: "2026-08-30",
  calories: {
    goal: 2200,
    consumed: 1500,
  },
  macros: {
    protein: { consumed: 95, goal: 150 },
    carbohydrates: { consumed: 180, goal: 250 },
    fat: { consumed: 52, goal: 70 },
  },
  steps: {
    current: 6400,
    goal: 10000,
  },
  foods: [
    {
      id: 1,
      name: "Greek yogurt and berries",
      meal: "Breakfast",
      calories: 310,
      protein: 24,
      carbohydrates: 38,
      fat: 7,
    },
    {
      id: 2,
      name: "Chicken rice bowl",
      meal: "Lunch",
      calories: 640,
      protein: 48,
      carbohydrates: 76,
      fat: 15,
    },
  ],
  workouts: [
    {
      id: 1,
      name: "Running",
      durationMinutes: 30,
      caloriesBurned: 280,
    },
  ],
});

export const emptyDashboardData = Object.freeze({
  ...mockDashboardData,
  calories: { goal: 2200, consumed: 0 },
  macros: {
    protein: { consumed: 0, goal: 150 },
    carbohydrates: { consumed: 0, goal: 250 },
    fat: { consumed: 0, goal: 70 },
  },
  steps: { current: 0, goal: 10000 },
  foods: [],
  workouts: [],
});

export const mockFoodCatalog = Object.freeze([
  { id: "catalog-chicken", name: "Grilled chicken breast", serving: "100 g", calories: 165, protein: 31, carbohydrates: 0, fat: 3.6 },
  { id: "catalog-rice", name: "Cooked white rice", serving: "1 cup", calories: 205, protein: 4.3, carbohydrates: 44.5, fat: 0.4 },
  { id: "catalog-apple", name: "Medium apple", serving: "1 apple", calories: 95, protein: 0.5, carbohydrates: 25, fat: 0.3 },
  { id: "catalog-yogurt", name: "Plain Greek yogurt", serving: "1 cup", calories: 130, protein: 23, carbohydrates: 9, fat: 0 },
  { id: "catalog-eggs", name: "Large eggs", serving: "2 eggs", calories: 144, protein: 12.6, carbohydrates: 0.7, fat: 9.5 },
  { id: "catalog-oats", name: "Cooked oatmeal", serving: "1 cup", calories: 166, protein: 5.9, carbohydrates: 28, fat: 3.6 },
  { id: "catalog-salmon", name: "Baked salmon", serving: "100 g", calories: 206, protein: 22, carbohydrates: 0, fat: 12 },
  { id: "catalog-banana", name: "Medium banana", serving: "1 banana", calories: 105, protein: 1.3, carbohydrates: 27, fat: 0.4 },
]);
