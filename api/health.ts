import type { IncomingMessage, ServerResponse } from 'node:http';
import { getExpectedAdminPassword, sendJson } from './_lib/auth.js';
import { isDatabaseConfigured } from './_lib/store.js';

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  const dbConfigured = isDatabaseConfigured();
  const { isConfigured: adminPasswordConfigured } = getExpectedAdminPassword();
  sendJson(res, 200, {
    ok: true,
    dbConfigured,
    adminPasswordConfigured,
    mode: dbConfigured ? 'postgres' : 'preview_memory',
  });
}
