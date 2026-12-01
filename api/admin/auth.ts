import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  clearSessionCookie,
  createSessionToken,
  getExpectedAdminPassword,
  isAdminAuthConfigured,
  isAdminAuthenticated,
  readJsonBody,
  sendJson,
  setSessionCookie,
} from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    return sendJson(res, 200, {
      authenticated: isAdminAuthenticated(req),
      adminPasswordConfigured: isAdminAuthConfigured(),
    });
  }

  if (req.method === 'POST') {
    if (!isAdminAuthConfigured()) {
      return sendJson(res, 503, {
        error: 'Admin authentication is disabled until ADMIN_PASSWORD and SESSION_SECRET are configured in environment variables.',
      });
    }
    const body = await readJsonBody<{ password?: string }>(req);
    const expected = getExpectedAdminPassword();
    if (!body.password || !expected || body.password !== expected) {
      return sendJson(res, 401, { error: 'Invalid admin credentials.' });
    }
    const token = createSessionToken('admin');
    if (!token) {
      return sendJson(res, 503, { error: 'Session signing secret is not configured.' });
    }
    setSessionCookie(res, token);
    return sendJson(res, 200, { authenticated: true });
  }

  if (req.method === 'DELETE') {
    clearSessionCookie(res);
    return sendJson(res, 200, { authenticated: false });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
