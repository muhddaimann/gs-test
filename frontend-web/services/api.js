import { API_URL } from '../config.js';
import { DEMO, session, saveSession } from './session.js';
import { demo } from './demo.js';
export { DEMO, signedIn } from './session.js';

export async function api(action, data = {}) {
  try {
    const current = session();
    let result;
    if (DEMO) result = demo(action, data, current);
    else {
      const response = await fetch(API_URL, {
        method: 'POST',
        body: JSON.stringify({ action, data, token: current?.token })
      });
      const body = await response.json();
      if (!response.ok || !body.success) {
        throw Object.assign(new Error(body.message || 'Request failed.'), { code: body.code });
      }
      result = body.data;
    }
    if (action === 'auth.login') saveSession(result);
    return result;
  } catch (error) {
    if (error.code === 'UNAUTHORIZED') saveSession(null);
    throw error;
  } finally {
    if (action === 'auth.logout') saveSession(null);
  }
}
