import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  clearSessionCookie,
  createSessionToken,
  getExpectedAdminPassword,
  isAdminAuthenticated,
  readJsonBody,
  sendJson,
  setSessionCookie,
} from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    const { isConfigured } = getExpectedAdminPassword();
    return sendJson(res, 200, {
      authenticated: isAdminAuthenticated(req),
      adminPasswordConfigured: isConfigured,
    });
  }

  if (req.method === 'POST') {
    const body = await readJsonBody<{ password?: string }>(req);
    const { password } = getExpectedAdminPassword();
    if (!body.password || body.password !== password) {
      return sendJson(res, 401, { error: 'Invalid admin credentials.' });
    }
    const token = createSessionToken('admin');
    setSessionCookie(res, token);
    return sendJson(res, 200, { authenticated: true });
  }

  if (req.method === 'DELETE') {
    clearSessionCookie(res);
    return sendJson(res, 200, { authenticated: false });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
