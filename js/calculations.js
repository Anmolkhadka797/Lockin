export const ACTIVITY_MULTIPLIERS = Object.freeze({
  sedentary: 1.2,
  lightly_active: 1.375,
  moderately_active: 1.55,
  very_active: 1.725,
  extra_active: 1.9,
});

export const GOAL_ADJUSTMENTS = Object.freeze({ lose: -500, maintain: 0, gain: 300 });
export const GOAL_LABELS = Object.freeze({ lose: "Lose weight", maintain: "Maintain weight", gain: "Gain weight" });

export function poundsToKilograms(pounds) {
  return pounds * 0.45359237;
}

export function feetAndInchesToCentimeters(feet, inches) {
  return ((feet * 12) + inches) * 2.54;
}

export function calculateBMR(profile) {
  const { age, sex, heightCm, weightKg } = profile;
  if (![age, heightCm, weightKg].every(Number.isFinite)) throw new Error("Age, height, and weight must be valid numbers.");
  if (!['male', 'female'].includes(sex)) throw new Error("Unknown sex value for the selected formula.");
  const base = (10 * weightKg) + (6.25 * heightCm) - (5 * age);
  return base + (sex === "male" ? 5 : -161);
}

export function calculateMaintenanceCalories(bmr, activityLevel) {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  if (!Number.isFinite(bmr) || !multiplier) throw new Error("Unknown activity level or invalid BMR.");
  return bmr * multiplier;
}

export function calculateCalorieTarget(maintenanceCalories, goal) {
  const adjustment = GOAL_ADJUSTMENTS[goal];
  if (!Number.isFinite(maintenanceCalories) || adjustment === undefined) throw new Error("Unknown goal or invalid maintenance calories.");
  return Math.max(1200, maintenanceCalories + adjustment);
}

export function validateProfile(values) {
  const errors = {};
  const number = (key) => values[key] === '' || values[key] == null ? NaN : Number(values[key]);
  if (!Number.isFinite(number("age")) || number("age") < 14 || number("age") > 100) errors.age = "Enter an age from 14 to 100.";
  if (!['male', 'female'].includes(values.sex)) errors.sex = "Select the sex used by the formula.";
  if (!ACTIVITY_MULTIPLIERS[values.activityLevel]) errors.activityLevel = "Select a valid activity level.";
  if (GOAL_ADJUSTMENTS[values.goal] === undefined) errors.goal = "Select a valid fitness goal.";

  if (values.units === "metric") {
    if (!Number.isFinite(number("heightCm")) || number("heightCm") < 120 || number("heightCm") > 250) errors.heightCm = "Enter a height from 120 to 250 cm.";
    if (!Number.isFinite(number("weightKg")) || number("weightKg") < 35 || number("weightKg") > 350) errors.weightKg = "Enter a weight from 35 to 350 kg.";
  } else if (values.units === "imperial") {
    if (!Number.isFinite(number("heightFeet")) || number("heightFeet") < 3 || number("heightFeet") > 8) errors.heightFeet = "Enter a height from 3 to 8 feet.";
    if (!Number.isFinite(number("heightInches")) || number("heightInches") < 0 || number("heightInches") > 11) errors.heightInches = "Enter inches from 0 to 11.";
    if (!Number.isFinite(number("weightLb")) || number("weightLb") < 75 || number("weightLb") > 770) errors.weightLb = "Enter a weight from 75 to 770 lb.";
  } else {
    errors.units = "Select metric or imperial units.";
  }
  return errors;
}

export function normalizeProfile(values) {
  return {
    age: Number(values.age),
    sex: values.sex,
    heightCm: values.units === "metric" ? Number(values.heightCm) : feetAndInchesToCentimeters(Number(values.heightFeet), Number(values.heightInches)),
    weightKg: values.units === "metric" ? Number(values.weightKg) : poundsToKilograms(Number(values.weightLb)),
    activityLevel: values.activityLevel,
    goal: values.goal,
  };
}

export function calculatePlan(profile) {
  const bmr = calculateBMR(profile);
  const maintenance = calculateMaintenanceCalories(bmr, profile.activityLevel);
  const target = calculateCalorieTarget(maintenance, profile.goal);
  return { bmr: Math.round(bmr), maintenance: Math.round(maintenance), target: Math.round(target), minimumApplied: maintenance + GOAL_ADJUSTMENTS[profile.goal] < 1200 };
}
