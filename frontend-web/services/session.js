import { API_URL } from '../config.js';

export const DEMO = !API_URL;
const key = `faith.session:${API_URL || 'demo'}`;

export function session() {
  const stored = sessionStorage.getItem(key);
  if (DEMO && stored === null) return { token: 'demo' };
  const current = JSON.parse(stored);
  if (current?.expires_at <= Date.now()) return null;
  return current;
}

export function signedIn() {
  return Boolean(session()?.token);
}

export function saveSession(value) {
  if (value) {
    const { token, expires_at } = value;
    sessionStorage.setItem(key, JSON.stringify({ token, expires_at }));
  } else if (DEMO) sessionStorage.setItem(key, 'null');
  else sessionStorage.removeItem(key);
}
