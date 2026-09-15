import { calculateBMR, calculateCalorieTarget, calculateMaintenanceCalories, feetAndInchesToCentimeters, poundsToKilograms, validateProfile } from "../js/calculations.js";

const checks = [
  calculateBMR({ age: 30, sex: "male", heightCm: 180, weightKg: 80 }) === 1780,
  Math.round(calculateMaintenanceCalories(1780, "moderately_active")) === 2759,
  calculateCalorieTarget(2500, "lose") === 2000,
  calculateCalorieTarget(2500, "maintain") === 2500,
  calculateCalorieTarget(2500, "gain") === 2800,
  Math.abs(feetAndInchesToCentimeters(5, 10) - 177.8) < 0.01,
  Math.abs(poundsToKilograms(190) - 86.18255) < 0.01,
  Object.keys(validateProfile({ units: "metric" })).length >= 6,
];

if (checks.some((passed) => !passed)) throw new Error("One or more calculator checks failed.");
print(`${checks.length} calculator checks passed.`);
