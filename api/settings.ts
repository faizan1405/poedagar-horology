import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthenticated, readJsonBody, sendJson } from './_lib/auth.js';
import { getStoreSettings, updateStoreSettings, type StoreSettings } from './_lib/store.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    const settings = await getStoreSettings();
    return sendJson(res, 200, { settings });
  }

  if (req.method === 'PATCH') {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    const body = await readJsonBody<Partial<StoreSettings>>(req);
    const settings = await updateStoreSettings(body);
    return sendJson(res, 200, { settings });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
