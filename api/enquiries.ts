import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthenticated, readJsonBody, sendJson } from './_lib/auth.js';
import {
  createEnquiry,
  isDatabaseConfigured,
  listEnquiries,
  updateEnquiryStatus,
  type EnquiryRecord,
} from './_lib/store.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    const enquiries = await listEnquiries();
    return sendJson(res, 200, { enquiries });
  }

  if (req.method === 'POST') {
    if (!isDatabaseConfigured()) {
      return sendJson(res, 503, {
        error: 'Enquiry submissions are disabled in Preview Mode until persistent PostgreSQL storage (DATABASE_URL) is configured.',
        previewMode: true,
      });
    }
    const body = await readJsonBody<{
      productName: string;
      customerName: string;
      customerEmail: string;
      customerMobile?: string;
      message?: string;
    }>(req);
    if (!body.customerName?.trim() || !body.customerEmail?.includes('@') || !body.productName) {
      return sendJson(res, 400, { error: 'Product, name, and valid email are required.' });
    }
    const enquiry = await createEnquiry({
      productName: body.productName,
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail.trim(),
      customerMobile: body.customerMobile?.trim(),
      message: body.message?.trim(),
    });
    return sendJson(res, 201, { enquiry });
  }

  if (req.method === 'PATCH') {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    const body = await readJsonBody<{ id: number; status: EnquiryRecord['status'] }>(req);
    const updated = await updateEnquiryStatus(Number(body.id), body.status);
    if (!updated) return sendJson(res, 404, { error: 'Enquiry not found' });
    return sendJson(res, 200, { enquiry: updated });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
