import { API_CONFIG } from "./config.js";

export async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), API_CONFIG.requestTimeoutMs);
  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...options,
      // Production authentication should use a Secure, HttpOnly session cookie.
      credentials: "include",
      headers: { "Content-Type": "application/json", ...options.headers },
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || `Request failed with status ${response.status}.`);
    return data;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function loginWithGoogle(credential) {
  return request("/auth/google", {
    method: "POST",
    body: JSON.stringify({ credential }),
  });
}

export function login(email, password, remember = false) {
  return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, remember }) });
}

export function register(firstName, email, password) {
  return request('/auth/register', { method: 'POST', body: JSON.stringify({ firstName, email, password }) });
}

export function getSessionFromApi() { return request('/auth/session'); }
export function logoutFromApi() { return request('/auth/logout', { method: 'POST' }); }
export function getDashboardData(date) { return request(`/dashboard?date=${encodeURIComponent(date)}`); }
export function saveCalorieGoal(profile) { return request('/calorie-goal', { method: 'PUT', body: JSON.stringify(profile) }); }
