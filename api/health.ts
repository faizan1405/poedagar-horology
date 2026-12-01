import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthConfigured, sendJson } from './_lib/auth.js';
import { isDatabaseConfigured } from './_lib/store.js';

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  const dbConfigured = isDatabaseConfigured();
  const adminPasswordConfigured = isAdminAuthConfigured();
  sendJson(res, 200, {
    ok: true,
    dbConfigured,
    adminPasswordConfigured,
    mode: dbConfigured ? 'production' : 'preview',
  });
}
