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
      let response, body;
      try {
        response = await fetch(API_URL, {
          method: 'POST',
          credentials: 'omit',
          signal: AbortSignal.timeout(30000),
          body: JSON.stringify({ action, data, token: current?.token })
        });
        body = await response.json();
      } catch (error) {
        if (error.name === 'TimeoutError') throw new Error('Faith took too long to respond. Check your request status before retrying.');
        if (error instanceof SyntaxError) throw new Error('Unexpected server response. Check the Apps Script deployment access.');
        throw new Error('Cannot reach Faith. Check your connection and try again.');
      }
      if (body?.code === 'CONFIG_ERROR') throw new Error('The staff spreadsheet is not configured. Contact the portal administrator.');
      if (typeof body?.success !== 'boolean') throw new Error('Unexpected response from Faith.');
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
