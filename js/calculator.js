import { logout, requireSession } from "./auth.js";
import { calculatePlan, GOAL_LABELS, normalizeProfile, validateProfile } from "./calculations.js";
import { userStorageKey } from './nutrition.js';

const session = requireSession();
const form = document.querySelector("#calorie-form");
const resultPanel = document.querySelector("#calculator-result");
const errorBanner = document.querySelector("#calculator-error");
const metricFields = document.querySelector("#metric-fields");
const imperialFields = document.querySelector("#imperial-fields");
const profileStorageKey = userStorageKey(session?.user?.id ?? 'demo', 'profile');
const goalStorageKey = userStorageKey(session?.user?.id ?? 'demo', 'goal');
let latestResult = null;

function getFormValues() {
  return Object.fromEntries(new FormData(form).entries());
}

function updateUnitFields(units) {
  const metric = units === "metric";
  metricFields.hidden = !metric;
  imperialFields.hidden = metric;
  metricFields.querySelectorAll("input").forEach((input) => { input.disabled = !metric; });
  imperialFields.querySelectorAll("input").forEach((input) => { input.disabled = metric; });
}

function showErrors(errors) {
  form.querySelectorAll("[data-error-for]").forEach((element) => { element.textContent = errors[element.dataset.errorFor] || ""; });
  form.querySelectorAll("input, select").forEach((input) => input.setAttribute("aria-invalid", String(Boolean(errors[input.name]))));
  const firstInvalid = form.querySelector('[aria-invalid="true"]');
  errorBanner.hidden = Object.keys(errors).length === 0;
  errorBanner.textContent = errorBanner.hidden ? "" : "Check the highlighted information before calculating.";
  firstInvalid?.focus();
}

function showResult(profile, plan) {
  document.querySelector("[data-result-target]").textContent = plan.target.toLocaleString();
  document.querySelector("[data-result-bmr]").textContent = plan.bmr.toLocaleString();
  document.querySelector("[data-result-maintenance]").textContent = plan.maintenance.toLocaleString();
  document.querySelector("[data-result-goal]").textContent = GOAL_LABELS[profile.goal];
  const adjustmentText = profile.goal === "lose" ? "subtracting 500 calories" : profile.goal === "gain" ? "adding 300 calories" : "using maintenance calories";
  const minimumText = plan.minimumApplied ? " A 1,200-calorie minimum was applied to avoid displaying an unusually low target." : "";
  document.querySelector("[data-result-explanation]").textContent = `We estimated a BMR of ${plan.bmr.toLocaleString()} calories, applied your activity level for maintenance of ${plan.maintenance.toLocaleString()}, then calculated your goal by ${adjustmentText}.${minimumText}`;
  resultPanel.hidden = false;
  resultPanel.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

form.addEventListener("change", (event) => {
  if (event.target.name === "units") updateUnitFields(event.target.value);
});
form.addEventListener('input', () => {
  latestResult = null;
  resultPanel.hidden = true;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = getFormValues();
  const errors = validateProfile(values);
  showErrors(errors);
  if (Object.keys(errors).length) return;
  try {
    const profile = normalizeProfile(values);
    const plan = calculatePlan(profile);
    latestResult = { profile, plan };
    showResult(profile, plan);
  } catch (error) {
    console.error(error);
    errorBanner.hidden = false;
    errorBanner.textContent = "We couldn’t calculate a safe estimate. Review your information and try again.";
  }
});

document.querySelector("[data-apply-goal]").addEventListener("click", () => {
  if (!latestResult) return;
  try {
    localStorage.setItem(profileStorageKey, JSON.stringify(latestResult.profile));
    localStorage.setItem(goalStorageKey, String(latestResult.plan.target));
    window.location.assign("dashboard.html");
  } catch {
    errorBanner.hidden = false;
    errorBanner.textContent = 'Could not save your profile. Browser storage may be full or blocked.';
  }
});

document.querySelector("[data-recalculate]").addEventListener("click", () => {
  resultPanel.hidden = true;
  form.querySelector("input, select")?.focus();
});

document.querySelector("[data-logout]")?.addEventListener("click", logout);

if (session) {
  try {
    const profile = JSON.parse(localStorage.getItem(profileStorageKey));
    if (profile) {
      for (const name of ['age', 'sex', 'heightCm', 'weightKg', 'activityLevel', 'goal']) form.elements[name].value = profile[name];
    }
  } catch { errorBanner.hidden = false; errorBanner.textContent = 'Saved profile could not be read. You can enter your details again.'; }
  updateUnitFields(form.elements.units.value);
}
