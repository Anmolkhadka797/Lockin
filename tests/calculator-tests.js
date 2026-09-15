import { calculateBMR, calculateCalorieTarget, calculateMaintenanceCalories, feetAndInchesToCentimeters, normalizeProfile, poundsToKilograms, validateProfile } from "../js/calculations.js";

const tests = [];
function test(name, run) { tests.push({ name, run }); }
function close(actual, expected, tolerance = 0.1) { if (Math.abs(actual - expected) > tolerance) throw new Error(`Expected ${expected}, received ${actual}`); }

test("Metric male BMR", () => close(calculateBMR({ age: 30, sex: "male", heightCm: 180, weightKg: 80 }), 1780));
test("Imperial height conversion", () => close(feetAndInchesToCentimeters(5, 10), 177.8));
test("Imperial weight conversion", () => close(poundsToKilograms(190), 86.1825));
test("Imperial profile normalization", () => { const profile = normalizeProfile({ units: "imperial", age: "25", sex: "male", heightFeet: "5", heightInches: "10", weightLb: "190", activityLevel: "moderately_active", goal: "lose" }); close(profile.heightCm, 177.8); close(profile.weightKg, 86.1825); });
test("Lose-weight adjustment", () => close(calculateCalorieTarget(2500, "lose"), 2000));
test("Maintain-weight adjustment", () => close(calculateCalorieTarget(2500, "maintain"), 2500));
test("Gain-weight adjustment", () => close(calculateCalorieTarget(2500, "gain"), 2800));
test("Activity multiplier", () => close(calculateMaintenanceCalories(1780, "moderately_active"), 2759));
test("Missing fields are rejected", () => { if (Object.keys(validateProfile({ units: "metric" })).length < 6) throw new Error("Missing fields were not all detected"); });
test("Invalid age, height, and weight", () => { const errors = validateProfile({ units: "metric", age: "3", sex: "male", heightCm: "50", weightKg: "5", activityLevel: "sedentary", goal: "maintain" }); if (!errors.age || !errors.heightCm || !errors.weightKg) throw new Error("Invalid ranges were not detected"); });
test("Unknown activity level", () => { try { calculateMaintenanceCalories(1700, "unknown"); throw new Error("Unknown activity was accepted"); } catch (error) { if (!error.message.includes("Unknown activity")) throw error; } });
test("Unknown goal", () => { try { calculateCalorieTarget(2200, "unknown"); throw new Error("Unknown goal was accepted"); } catch (error) { if (!error.message.includes("Unknown goal")) throw error; } });

const results = document.querySelector("#results");
let passed = 0;
tests.forEach(({ name, run }) => { const item = document.createElement("li"); try { run(); passed += 1; item.className = "pass"; item.textContent = `PASS — ${name}`; } catch (error) { item.className = "fail"; item.textContent = `FAIL — ${name}: ${error.message}`; } results.append(item); });
document.querySelector("#summary").textContent = `${passed} of ${tests.length} tests passed.`;
