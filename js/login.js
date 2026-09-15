import { createEmailSession, createGoogleSession, getSession } from "./auth.js";
import { API_CONFIG } from "./config.js";

const loginForm = document.querySelector("#login-form");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const formError = document.querySelector("#form-error");
const submitButton = loginForm.querySelector("button[type='submit']");
const buttonText = submitButton.querySelector("[data-button-text]");
const buttonContainer = document.querySelector("#google-signin-button");
const statusElement = document.querySelector("#login-status");
const setupHelp = document.querySelector("#oauth-setup-help");

function setGoogleStatus(message, type = "") {
  statusElement.textContent = message;
  statusElement.className = `login-status${type ? ` login-status--${type}` : ""}`;
}

function setFieldError(input, message) {
  input.setAttribute("aria-invalid", String(Boolean(message)));
  document.querySelector(`#${input.id}-error`).textContent = message;
}

function validateForm() {
  let valid = true;
  const email = emailInput.value.trim();
  setFieldError(emailInput, "");
  setFieldError(passwordInput, "");
  formError.hidden = true;

  if (!email) {
    setFieldError(emailInput, "Enter your email address.");
    valid = false;
  } else if (!emailInput.validity.valid) {
    setFieldError(emailInput, "Enter a valid email such as alex@example.com.");
    valid = false;
  }
  if (!passwordInput.value) {
    setFieldError(passwordInput, "Enter your password.");
    valid = false;
  } else if (passwordInput.value.length < 8) {
    setFieldError(passwordInput, "Your demo password must contain at least 8 characters.");
    valid = false;
  }
  if (!valid) loginForm.querySelector('[aria-invalid="true"]')?.focus();
  return valid;
}

function setLoading(isLoading) {
  submitButton.disabled = isLoading;
  submitButton.dataset.loading = String(isLoading);
  buttonText.textContent = isLoading ? "Signing in…" : "Sign in to Lockin";
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateForm()) return;
  setLoading(true);
  try {
    await createEmailSession(emailInput.value.trim(), passwordInput.value, loginForm.elements.remember.checked);
    buttonText.textContent = "Success — opening dashboard";
    window.location.assign("dashboard.html");
  } catch (error) {
    console.error(error);
    formError.textContent = "We couldn’t sign you in. Please try again.";
    formError.hidden = false;
    setLoading(false);
  }
});

document.querySelector("[data-password-toggle]").addEventListener("click", (event) => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  event.currentTarget.textContent = showing ? "Show" : "Hide";
  event.currentTarget.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  passwordInput.focus();
});

document.querySelector("[data-forgot-password]").addEventListener("click", (event) => {
  event.preventDefault();
  formError.textContent = "Password recovery needs the future backend and email service. For this demo, enter any 8-character password.";
  formError.hidden = false;
});

async function handleCredentialResponse(response) {
  if (!response?.credential) {
    setGoogleStatus("Google did not return a sign-in credential. Please try again.", "error");
    return;
  }
  setGoogleStatus("Opening your dashboard…");
  try {
    await createGoogleSession(response.credential);
    setGoogleStatus("Signed in successfully.", "success");
    window.location.assign("dashboard.html");
  } catch (error) {
    console.error(error);
    setGoogleStatus(error.message || "Google sign-in failed. Please try again.", "error");
  }
}

function waitForGoogleLibrary() {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      if (window.google?.accounts?.id) {
        window.clearInterval(timer);
        resolve();
      } else if (Date.now() - startedAt > 10000) {
        window.clearInterval(timer);
        reject(new Error("Google Sign-In could not load. The demo email login is still available."));
      }
    }, 100);
  });
}

async function initializeGoogleSignIn() {
  if (getSession()?.user) {
    window.location.replace("dashboard.html");
    return;
  }
  if (API_CONFIG.googleClientId.startsWith("PASTE_")) {
    setupHelp.open = false;
    setGoogleStatus("Google setup is optional for now; demo email login works above.");
    return;
  }
  try {
    await waitForGoogleLibrary();
    window.google.accounts.id.initialize({ client_id: API_CONFIG.googleClientId, callback: handleCredentialResponse, auto_select: false });
    window.google.accounts.id.renderButton(buttonContainer, {
      type: "standard",
      theme: "filled_black",
      size: "large",
      text: "continue_with",
      shape: "pill",
      logo_alignment: "left",
      width: Math.min(360, buttonContainer.clientWidth || 320),
    });
    setGoogleStatus("Choose your Google account or use the demo login above.");
  } catch (error) {
    console.error(error);
    setGoogleStatus(error.message, "error");
  }
}

initializeGoogleSignIn();
