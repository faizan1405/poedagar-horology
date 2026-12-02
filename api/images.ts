import type { IncomingMessage, ServerResponse } from 'node:http';
import crypto from 'node:crypto';
import { getPool } from './_lib/store.js';
import { isAdminAuthenticated, sendJson, readJsonBody } from './_lib/auth.js';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const pool = getPool();
  const urlObj = new URL(req.url || '/', 'http://localhost');
  const idParam = urlObj.searchParams.get('id')?.trim() || '';

  if (req.method === 'GET') {
    const id = idParam;
    if (!id) {
      return sendJson(res, 400, { error: 'Image id is required.' });
    }
    if (!pool) {
      return sendJson(res, 404, { error: 'Image not found.' });
    }
    try {
      const result = await pool.query(
        'SELECT mime_type, data FROM product_images WHERE id = $1 LIMIT 1',
        [id]
      );
      if (result.rows.length === 0) {
        return sendJson(res, 404, { error: 'Image not found.' });
      }
      const row = result.rows[0];
      res.statusCode = 200;
      res.setHeader('Content-Type', String(row.mime_type));
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.end(row.data);
      return;
    } catch (error) {
      return sendJson(res, 500, {
        error: error instanceof Error ? error.message : 'Failed to load image',
      });
    }
  }

  if (req.method === 'POST') {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    if (!pool) {
      return sendJson(res, 503, { error: 'Persistent database storage is required for image uploads.' });
    }
    const body = (await readJsonBody(req)) as { mimeType?: string; dataBase64?: string };
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';
    const dataBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64.trim() : '';

    if (!ALLOWED_MIME.has(mimeType)) {
      return sendJson(res, 400, { error: 'Unsupported image type. Allowed: JPEG, PNG, WebP.' });
    }
    if (!dataBase64) {
      return sendJson(res, 400, { error: 'Image data is required.' });
    }

    const buffer = Buffer.from(dataBase64, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_BYTES) {
      return sendJson(res, 400, { error: 'Image size must be between 1 byte and 2 MB.' });
    }

    const id = `img_${crypto.randomUUID()}`;
    try {
      await pool.query(
        'INSERT INTO product_images (id, mime_type, data) VALUES ($1, $2, $3)',
        [id, mimeType, buffer]
      );
      return sendJson(res, 201, { id, url: `/api/images?id=${id}` });
    } catch (error) {
      return sendJson(res, 500, {
        error: error instanceof Error ? error.message : 'Failed to save image',
      });
    }
  }

  if (req.method === 'DELETE') {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    const id = idParam;
    if (!id) {
      return sendJson(res, 400, { error: 'Image id is required.' });
    }
    if (pool) {
      await pool.query('DELETE FROM product_images WHERE id = $1', [id]);
    }
    return sendJson(res, 200, { deleted: true, id });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return sendJson(res, 405, { error: 'Method Not Allowed' });
}
