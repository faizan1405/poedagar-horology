import type { IncomingMessage, ServerResponse } from 'node:http';
import { getPool } from '../_lib/store.js';
import { readJsonBody, sendJson } from '../_lib/auth.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const pool = getPool();
  if (!pool) {
    return sendJson(res, 503, { error: 'Order tracking requires a connected database.' });
  }

  if (req.method === 'GET') {
    const url = new URL(req.url || '/', 'http://localhost');
    const orderCode = url.searchParams.get('orderCode')?.trim() || '';
    const contact = url.searchParams.get('contact')?.trim().toLowerCase() || '';

    if (!orderCode || !contact) {
      return sendJson(res, 400, { error: 'Order ID and email or mobile number are required.' });
    }

    try {
      const ordRes = await pool.query(
        `SELECT id, order_code, customer_name, customer_email, customer_mobile,
                shipping_address, billing_address, indian_pin, indian_state,
                subtotal_paise, discount_paise, shipping_paise, total_paise,
                status, payment_method, courier_name, tracking_number,
                return_status, return_reason, created_at
         FROM orders
         WHERE UPPER(order_code) = UPPER($1)
           AND (LOWER(customer_email) = $2 OR customer_mobile = $2)
         LIMIT 1`,
        [orderCode, contact]
      );

      if (ordRes.rows.length === 0) {
        return sendJson(res, 404, { error: 'No matching order found for that Order ID and contact.' });
      }

      const o = ordRes.rows[0];
      const itemsRes = await pool.query(
        `SELECT product_id, product_name, unit_price_paise, quantity
         FROM order_items WHERE order_id = $1`,
        [o.id]
      );

      return sendJson(res, 200, {
        order: {
          orderCode: o.order_code,
          customerName: o.customer_name,
          customerEmail: o.customer_email,
          customerMobile: o.customer_mobile,
          shippingAddress: o.shipping_address,
          billingAddress: o.billing_address,
          indianPin: o.indian_pin,
          indianState: o.indian_state,
          subtotalPaise: Number(o.subtotal_paise),
          discountPaise: Number(o.discount_paise),
          shippingPaise: Number(o.shipping_paise ?? 0),
          totalPaise: Number(o.total_paise),
          status: o.status,
          paymentMethod: o.payment_method,
          courierName: o.courier_name ?? '',
          trackingNumber: o.tracking_number ?? '',
          returnStatus: o.return_status ?? 'none',
          returnReason: o.return_reason ?? '',
          createdAt: new Date(o.created_at).toISOString(),
          items: itemsRes.rows.map((it) => ({
            productId: it.product_id,
            productName: it.product_name,
            unitPricePaise: Number(it.unit_price_paise),
            quantity: Number(it.quantity),
          })),
        },
      });
    } catch (error) {
      return sendJson(res, 500, {
        error: error instanceof Error ? error.message : 'Failed to look up order',
      });
    }
  }

  if (req.method === 'POST') {
    const body = (await readJsonBody(req)) as {
      orderCode?: string;
      contact?: string;
      action?: 'request_return';
      reason?: string;
    };
    const orderCode = body.orderCode?.trim() || '';
    const contact = body.contact?.trim().toLowerCase() || '';
    const reason = body.reason?.trim() || '';

    if (!orderCode || !contact || body.action !== 'request_return') {
      return sendJson(res, 400, { error: 'Valid orderCode, contact, and action are required.' });
    }

    try {
      const upd = await pool.query(
        `UPDATE orders
         SET return_status = 'requested', return_reason = $3, updated_at = NOW()
         WHERE UPPER(order_code) = UPPER($1)
           AND (LOWER(customer_email) = $2 OR customer_mobile = $2)
           AND status = 'delivered'
           AND return_status = 'none'
         RETURNING order_code, return_status`,
        [orderCode, contact, reason.slice(0, 300)]
      );
      if (upd.rows.length === 0) {
        return sendJson(res, 400, {
          error: 'Return request is only available for delivered orders without an existing return.',
        });
      }
      return sendJson(res, 200, {
        orderCode: upd.rows[0].order_code,
        returnStatus: upd.rows[0].return_status,
      });
    } catch (error) {
      return sendJson(res, 500, {
        error: error instanceof Error ? error.message : 'Failed to submit return request',
      });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return sendJson(res, 405, { error: 'Method Not Allowed' });
}
