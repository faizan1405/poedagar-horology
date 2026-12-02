import type { IncomingMessage, ServerResponse } from 'node:http';
import { getPool } from './_lib/store.js';
import { isAdminAuthenticated, sendJson } from './_lib/auth.js';

export interface CustomerSummary {
  id: number;
  name: string;
  email: string;
  mobile: string;
  shippingAddress: string;
  billingAddress: string;
  indianPin: string;
  indianState: string;
  totalOrders: number;
  completedPurchasePaise: number;
  lastOrderAt: string;
  orders: Array<{
    orderCode: string;
    totalPaise: number;
    status: string;
    createdAt: string;
  }>;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!isAdminAuthenticated(req)) {
    return sendJson(res, 401, { error: 'Unauthorized' });
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  const pool = getPool();
  if (!pool) {
    return sendJson(res, 200, { customers: [] });
  }

  try {
    const custRes = await pool.query(
      `SELECT id, full_name, email, mobile, created_at FROM customers ORDER BY id DESC`
    );
    const ordRes = await pool.query(
      `SELECT customer_id, order_code, shipping_address, billing_address, indian_pin, indian_state, total_paise, status, created_at
       FROM orders ORDER BY id DESC`
    );

    const ordersByCust = new Map<number, typeof ordRes.rows>();
    for (const row of ordRes.rows) {
      const cid = Number(row.customer_id);
      const list = ordersByCust.get(cid) ?? [];
      list.push(row);
      ordersByCust.set(cid, list);
    }

    const customers: CustomerSummary[] = custRes.rows.map((c) => {
      const list = ordersByCust.get(Number(c.id)) ?? [];
      const latest = list[0];
      const completedPaise = list
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.total_paise), 0);

      return {
        id: Number(c.id),
        name: String(c.full_name),
        email: String(c.email),
        mobile: String(c.mobile),
        shippingAddress: latest ? String(latest.shipping_address) : '—',
        billingAddress: latest ? String(latest.billing_address) : '—',
        indianPin: latest ? String(latest.indian_pin) : '—',
        indianState: latest ? String(latest.indian_state) : '—',
        totalOrders: list.length,
        completedPurchasePaise: completedPaise,
        lastOrderAt: latest ? new Date(latest.created_at).toISOString() : new Date(c.created_at).toISOString(),
        orders: list.map((o) => ({
          orderCode: String(o.order_code),
          totalPaise: Number(o.total_paise),
          status: String(o.status),
          createdAt: new Date(o.created_at).toISOString(),
        })),
      };
    });

    return sendJson(res, 200, { customers });
  } catch (error) {
    return sendJson(res, 500, {
      error: error instanceof Error ? error.message : 'Failed to load customers',
    });
  }
}
