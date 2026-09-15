import { API_CONFIG } from "./config.js";
import { loginWithGoogle, login, register } from "./api.js";

const sessionKey = "lockin-session";

function saveSession(session, remember = false) {
  sessionStorage.removeItem(sessionKey);
  localStorage.removeItem(sessionKey);
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(sessionKey, JSON.stringify(session));
}

function decodeGoogleProfile(credential) {
  const payload = credential.split(".")[1];
  if (!payload) throw new Error("Google returned an invalid credential.");
  const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
  const decoded = decodeURIComponent(atob(normalized).split("").map((character) => `%${character.charCodeAt(0).toString(16).padStart(2, "0")}`).join(""));
  const profile = JSON.parse(decoded);
  return {
    id: profile.sub,
    firstName: profile.given_name || profile.name?.split(" ")[0] || "Athlete",
    fullName: profile.name || "Lockin athlete",
    email: profile.email,
    picture: profile.picture || "",
  };
}

export async function createGoogleSession(credential) {
  let session;
  if (API_CONFIG.useMockData) {
    // Development only: production must verify this credential on the backend.
    session = { user: decodeGoogleProfile(credential), token: null, mode: "development" };
  } else {
    session = await loginWithGoogle(credential);
  }
  saveSession(session);
  return session;
}

export async function createDemoSession(email, remember = false) {
  email = email.trim().toLowerCase();
  const nameFromEmail = email.split("@")[0].split(/[._-]/)[0] || "Athlete";
  const firstName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
  const session = {
    user: { id: `demo-${email}`, firstName, fullName: firstName, email, picture: "" },
    token: null,
    mode: "demo",
  };
  await new Promise((resolve) => window.setTimeout(resolve, 650));
  saveSession(session, remember);
  return session;
}

export async function createEmailSession(email, password, remember = false) {
  if (API_CONFIG.useMockData) return createDemoSession(email, remember);
  const response = await login(email, password, remember);
  if (!response.user) throw new Error('The backend did not return a user.');
  const session = { user: response.user, mode: 'backend' };
  saveSession(session, remember);
  return session;
}

export async function createRegistrationSession(firstName, email, password) {
  email = email.trim().toLowerCase();
  if (API_CONFIG.useMockData) {
    const session = { user: { id: `demo-${email}`, firstName, fullName: firstName, email, picture: '' }, mode: 'demo' };
    saveSession(session);
    return session;
  }
  const response = await register(firstName, email, password);
  if (!response.user) throw new Error('The backend did not return a user.');
  const session = { user: response.user, mode: 'backend' };
  saveSession(session);
  return session;
}

export function getSession() {
  try {
    const value = sessionStorage.getItem(sessionKey) || localStorage.getItem(sessionKey);
    return value ? JSON.parse(value) : null;
  } catch {
    sessionStorage.removeItem(sessionKey);
    localStorage.removeItem(sessionKey);
    return null;
  }
}

export function requireSession() {
  const session = getSession();
  if (!session?.user) {
    window.location.replace("index.html");
    return null;
  }
  return session;
}

export function logout() {
  sessionStorage.removeItem(sessionKey);
  localStorage.removeItem(sessionKey);
  window.google?.accounts?.id?.disableAutoSelect();
  window.location.replace("index.html");
}
