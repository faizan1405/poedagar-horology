import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthenticated, readJsonBody, sendJson } from './_lib/auth.js';
import { listProducts, upsertProduct, type ProductRecord } from './_lib/store.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || '/api/products', 'http://localhost');
  if (req.method === 'GET') {
    const includeArchived =
      url.searchParams.get('includeArchived') === '1' && isAdminAuthenticated(req);
    const products = await listProducts(includeArchived);
    return sendJson(res, 200, { products });
  }

  if (!isAdminAuthenticated(req)) {
    return sendJson(res, 401, { error: 'Unauthorized' });
  }

  if (req.method === 'POST' || req.method === 'PATCH') {
    const body = await readJsonBody<Partial<ProductRecord> & { id: string }>(req);
    if (!body.id) {
      return sendJson(res, 400, { error: 'Product id is required' });
    }
    const updated = await upsertProduct(body);
    return sendJson(res, 200, { product: updated });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
