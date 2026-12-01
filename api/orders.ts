import type { IncomingMessage, ServerResponse } from 'node:http';
import { isAdminAuthenticated, readJsonBody, sendJson } from './_lib/auth.js';
import {
  createOrder,
  getStoreSettings,
  isDatabaseConfigured,
  listOrders,
  listProducts,
  updateOrderStatus,
  type OrderStatus,
} from './_lib/store.js';

interface CheckoutBody {
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  shippingAddress: string;
  billingAddress?: string;
  indianPin: string;
  indianState: string;
  paymentMethod?: 'gateway_pending' | 'cod_pending';
  items: { productId: string; quantity: number }[];
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    const orders = await listOrders();
    return sendJson(res, 200, { orders });
  }

  if (req.method === 'POST') {
    if (!isDatabaseConfigured()) {
      return sendJson(res, 503, {
        error: 'Order submissions are disabled in Preview Mode until persistent PostgreSQL storage (DATABASE_URL) is configured.',
        previewMode: true,
      });
    }
    const body = await readJsonBody<CheckoutBody>(req);
    const mobileClean = (body.customerMobile || '').replace(/\D/g, '').slice(-10);
    const pinClean = (body.indianPin || '').replace(/\D/g, '');

    if (!body.customerName?.trim() || !body.customerEmail?.includes('@')) {
      return sendJson(res, 400, { error: 'Valid customer name and email are required.' });
    }
    if (!/^[6-9]\d{9}$/.test(mobileClean)) {
      return sendJson(res, 400, { error: 'Valid 10-digit Indian mobile number is required.' });
    }
    if (!/^[1-9]\d{5}$/.test(pinClean)) {
      return sendJson(res, 400, { error: 'Valid 6-digit Indian PIN code is required.' });
    }
    if (!body.shippingAddress?.trim() || !body.indianState?.trim()) {
      return sendJson(res, 400, { error: 'Shipping address and Indian state are required.' });
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return sendJson(res, 400, { error: 'At least one item is required.' });
    }

    const catalog = await listProducts(false);
    const settings = await getStoreSettings();
    if (settings.demoPricingActive && !settings.gatewayEnabled && !settings.codEnabled) {
      return sendJson(res, 503, {
        error:
          'Live customer orders and payments are disabled until real pricing, payment methods, and shipping policies are approved.',
        ordersDisabled: true,
      });
    }
    let subtotalPaise = 0;
    let discountPaise = 0;
    const validatedItems: {
      productId: string;
      productName: string;
      unitPricePaise: number;
      quantity: number;
    }[] = [];

    for (const reqItem of body.items) {
      const prod = catalog.find((p) => p.id === reqItem.productId);
      const qty = Math.max(1, Math.floor(Number(reqItem.quantity) || 0));
      if (!prod) {
        return sendJson(res, 400, { error: `Product not found: ${reqItem.productId}` });
      }
      if (prod.stockQty < qty) {
        return sendJson(res, 409, {
          error: `Insufficient stock for ${prod.name} (${prod.stockQty} available).`,
        });
      }
      subtotalPaise += prod.pricePaise * qty;
      discountPaise += prod.discountPaise * qty;
      validatedItems.push({
        productId: prod.id,
        productName: prod.name,
        unitPricePaise: prod.pricePaise,
        quantity: qty,
      });
    }

    const totalPaise = Math.max(0, subtotalPaise - discountPaise);
    const paymentMethod =
      body.paymentMethod === 'cod_pending' && settings.codEnabled
        ? 'cod_pending'
        : 'gateway_pending';

    const order = await createOrder({
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail.trim(),
      customerMobile: mobileClean,
      shippingAddress: body.shippingAddress.trim(),
      billingAddress: (body.billingAddress || body.shippingAddress).trim(),
      indianPin: pinClean,
      indianState: body.indianState.trim(),
      subtotalPaise,
      discountPaise,
      totalPaise,
      paymentMethod,
      isDemoOrder: settings.demoPricingActive,
      items: validatedItems,
    });

    return sendJson(res, 201, { order });
  }

  if (req.method === 'PATCH') {
    if (!isAdminAuthenticated(req)) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }
    const body = await readJsonBody<{ orderCode: string; status: OrderStatus }>(req);
    if (!body.orderCode || !body.status) {
      return sendJson(res, 400, { error: 'orderCode and status are required' });
    }
    const updated = await updateOrderStatus(body.orderCode, body.status);
    if (!updated) return sendJson(res, 404, { error: 'Order not found' });
    return sendJson(res, 200, { order: updated });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
