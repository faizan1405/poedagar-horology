import { Pool } from 'pg';

export interface ProductRecord {
  id: string;
  slug: string;
  index: string;
  name: string;
  subtitle: string;
  tagline: string;
  editorialStory: string;
  dialColor: string;
  bezelFinish: string;
  braceletFinish: string;
  accentHex: string;
  pricePaise: number;
  discountPaise: number;
  isDemoPrice: boolean;
  stockQty: number;
  isArchived: boolean;
  image: string;
  gallery: { id: string; label: string; src: string; alt: string }[];
  complication: string;
  macroHighlights: { title: string; detail: string }[];
  specs: { label: string; value: string; note?: string }[];
  specDisclaimer?: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderRecord {
  id: number;
  orderCode: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  shippingAddress: string;
  billingAddress: string;
  indianPin: string;
  indianState: string;
  subtotalPaise: number;
  discountPaise: number;
  totalPaise: number;
  status: OrderStatus;
  paymentMethod: 'gateway_pending' | 'cod_pending' | 'paid';
  isDemoOrder: boolean;
  items: { productId: string; productName: string; unitPricePaise: number; quantity: number }[];
  createdAt: string;
}

export interface EnquiryRecord {
  id: number;
  productName: string;
  customerName: string;
  customerEmail: string;
  customerMobile?: string;
  message?: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

export interface StoreSettings {
  businessName: string;
  supportEmail: string;
  demoPricingActive: boolean;
  gatewayProvider: string;
  gatewayEnabled: boolean;
  codEnabled: boolean;
  shippingChargePaise: number;
  freeShippingThresholdPaise: number;
  estimatedDeliveryDays: string;
  whatsappNumber: string;
}

const SEED_PRODUCTS: ProductRecord[] = [
  {
    id: 'black-gold-two-tone',
    slug: 'black-gold-two-tone',
    index: '01',
    name: 'Noir & Gold Two-Tone',
    subtitle: 'Day-Date · Roman & Crystal Dial',
    tagline: 'Contrast of matte black, gold-tone Roman numerals, and two-tone steel.',
    editorialStory:
      'Anchored by a 41mm stainless steel case and polished gold-tone bezel, the Noir & Gold edition frames a matte black dial with applied gold Roman numerals at XII, III, VI, and IX, crystal hour markers, an inner 05–60 minute track, and a Day-Date aperture at 3 o’clock.',
    dialColor: 'Matte Black with Gold Roman Numerals & Crystal Markers',
    bezelFinish: 'Polished Gold-Tone Bezel',
    braceletFinish: 'Two-Tone Silver & Gold Multi-Link Stainless Steel',
    accentHex: '#B8924A',
    pricePaise: 100000,
    discountPaise: 0,
    isDemoPrice: false,
    stockQty: 12,
    isArchived: false,
    image: '/assets/watch-gold-front.jpg',
    gallery: [
      {
        id: 'front',
        label: 'Front · Travertine',
        src: '/assets/watch-gold-front.jpg',
        alt: 'POEDAGAR Noir & Gold Two-Tone front studio view on warm travertine stone',
      },
      {
        id: 'three-quarter',
        label: 'Three-Quarter · Slate',
        src: '/assets/watch-gold-hero.jpg',
        alt: 'POEDAGAR Noir & Gold Two-Tone three-quarter editorial view',
      },
      {
        id: 'macro',
        label: 'Macro · Dial & Bezel',
        src: '/assets/watch-gold-macro.png',
        alt: 'POEDAGAR Noir & Gold Two-Tone macro close-up of Roman numerals and SUN 8 window',
      },
    ],
    complication: 'Day-Date Aperture (3 o’clock)',
    macroHighlights: [
      {
        title: 'Dial & Numerals',
        detail:
          'Gold-tone Roman numerals (XII, III, VI, IX) paired with crystal-set hour markers and a 05–60 inner minute track.',
      },
      {
        title: 'Case & Window',
        detail:
          '41mm × 11mm stainless steel case topped with a Hardlex dial window and fluted gold-tone crown.',
      },
      {
        title: 'Bracelet & Clasp',
        detail:
          '19mm wide, 25cm stainless steel multi-link bracelet secured by a push-button hidden clasp (150g total weight).',
      },
    ],
    specs: [
      { label: 'Movement', value: 'Original Quartz' },
      { label: 'Case Diameter', value: '41mm' },
      { label: 'Case Thickness', value: '11mm' },
      { label: 'Dial Window', value: 'Hardlex' },
      { label: 'Band Material', value: 'Stainless Steel' },
      { label: 'Strap Width', value: '19mm' },
      { label: 'Band Length', value: '25cm' },
      { label: 'Weight', value: '150g' },
      { label: 'Clasp Type', value: 'Push Button Hidden Clasp' },
      {
        label: 'Water Resistance',
        value: '30ATM (Supplier Sheet — Pending Confirmation)',
        note: 'Supplier parameter graphic prints "30ATM Waterproof", whereas the Midnight Blue and Burgundy dials print "30M WATER RESISTANT". Flagged as conflicting supplier information for owner confirmation.',
      },
    ],
    specDisclaimer:
      'Specifications sourced from the supplied product parameter sheet. Note: Supplier sheet lists "30ATM", which conflicts with "30M WATER RESISTANT" printed on the sister dials—flagged for owner confirmation.',
  },
  {
    id: 'midnight-blue-sunburst',
    slug: 'midnight-blue-sunburst',
    index: '02',
    name: 'Midnight Blue Sunburst',
    subtitle: 'Date Aperture · Brushed Steel',
    tagline: 'Radial midnight-blue dial paired with polished silver-tone steel.',
    editorialStory:
      'Designed around a deep midnight-blue sunburst dial, this edition pairs faceted silver-tone markers at the cardinal hours with dot indices, a framed date window at 3 o’clock, and a multi-link stainless steel bracelet.',
    dialColor: 'Deep Midnight Blue Sunburst',
    bezelFinish: 'Polished Silver-Tone Bezel',
    braceletFinish: 'Silver-Tone Multi-Link Stainless Steel',
    accentHex: '#3A5E9C',
    pricePaise: 100000,
    discountPaise: 0,
    isDemoPrice: false,
    stockQty: 14,
    isArchived: false,
    image: '/assets/watch-blue-travertine.jpg',
    gallery: [
      {
        id: 'three-quarter',
        label: 'Three-Quarter · Travertine',
        src: '/assets/watch-blue-travertine.jpg',
        alt: 'POEDAGAR Midnight Blue Sunburst resting on warm travertine stone',
      },
      {
        id: 'front',
        label: 'Front · Architectural',
        src: '/assets/watch-blue-studio.jpg',
        alt: 'POEDAGAR Midnight Blue Sunburst upright front studio view',
      },
      {
        id: 'macro',
        label: 'Macro · Sunburst Dial',
        src: '/assets/watch-blue-macro.png',
        alt: 'POEDAGAR Midnight Blue Sunburst macro close-up of dial and faceted markers',
      },
    ],
    complication: 'Date Aperture (3 o’clock)',
    macroHighlights: [
      {
        title: 'Sunburst Dial',
        detail:
          'Radial midnight-blue finish with the POEDAGAR shield emblem, faceted cardinal markers, and dauphine-style silver hands.',
      },
      {
        title: 'Date & Dial Print',
        detail:
          'Framed date aperture at 3 o’clock with "QUARTZ" and "30M WATER RESISTANT" printed above 6 o’clock.',
      },
      {
        title: 'Multi-Link Bracelet',
        detail:
          'Polished and brushed silver-tone multi-link stainless steel bracelet integrated into sculpted lugs.',
      },
    ],
    specs: [
      { label: 'Movement', value: 'Quartz (Dial Print)' },
      { label: 'Dial Finish', value: 'Midnight Blue Sunburst' },
      { label: 'Complication', value: 'Date Window (3 o’clock)' },
      { label: 'Water Resistance', value: '30M Water Resistant (Dial Print)' },
      { label: 'Case & Bracelet', value: 'Silver-Tone Stainless Steel' },
    ],
    specDisclaimer:
      'Only attributes directly visible on the original Midnight Blue photograph are listed; exact case dimensions and weight were not provided.',
  },
  {
    id: 'burgundy-plum-sunburst',
    slug: 'burgundy-plum-sunburst',
    index: '03',
    name: 'Burgundy Sunburst',
    subtitle: 'Date Aperture · Brushed Steel',
    tagline: 'Rich plum-burgundy sunburst dial framed in polished steel.',
    editorialStory:
      'A study in warm tonal depth, the Burgundy Sunburst edition catches ambient light across its plum-red radial dial, accented by faceted silver cardinal markers, a framed date aperture at 3 o’clock, and a multi-link steel bracelet.',
    dialColor: 'Deep Burgundy-Plum Sunburst',
    bezelFinish: 'Polished Silver-Tone Bezel',
    braceletFinish: 'Silver-Tone Multi-Link Stainless Steel',
    accentHex: '#8E3E5D',
    pricePaise: 100000,
    discountPaise: 0,
    isDemoPrice: false,
    stockQty: 9,
    isArchived: false,
    image: '/assets/watch-burgundy-front.jpg',
    gallery: [
      {
        id: 'front',
        label: 'Front · Travertine',
        src: '/assets/watch-burgundy-front.jpg',
        alt: 'POEDAGAR Burgundy Sunburst front studio view on warm ivory pedestal',
      },
      {
        id: 'three-quarter',
        label: 'Three-Quarter · Charcoal',
        src: '/assets/watch-burgundy-studio.jpg',
        alt: 'POEDAGAR Burgundy Sunburst three-quarter studio view',
      },
      {
        id: 'macro',
        label: 'Macro · Plum Dial',
        src: '/assets/watch-burgundy-macro.png',
        alt: 'POEDAGAR Burgundy Sunburst macro close-up of plum radial dial',
      },
    ],
    complication: 'Date Aperture (3 o’clock)',
    macroHighlights: [
      {
        title: 'Plum Sunburst Dial',
        detail:
          'Deep burgundy-plum radial dial with silver-tone POEDAGAR shield emblem and faceted markers at 12, 3, 6, and 9.',
      },
      {
        title: 'Date & Dial Print',
        detail:
          'Framed date window at 3 o’clock with "QUARTZ" and "30M WATER RESISTANT" printed above 6 o’clock.',
      },
      {
        title: 'Integrated Steel',
        detail:
          'Polished silver-tone bezel and multi-link bracelet matching the Midnight Blue silhouette.',
      },
    ],
    specs: [
      { label: 'Movement', value: 'Quartz (Dial Print)' },
      { label: 'Dial Finish', value: 'Burgundy-Plum Sunburst' },
      { label: 'Complication', value: 'Date Window (3 o’clock)' },
      { label: 'Water Resistance', value: '30M Water Resistant (Dial Print)' },
      { label: 'Case & Bracelet', value: 'Silver-Tone Stainless Steel' },
    ],
    specDisclaimer:
      'Only attributes directly visible on the original Burgundy photograph are listed; exact case dimensions and weight were not provided.',
  },
];

interface MemoryStore {
  products: ProductRecord[];
  orders: OrderRecord[];
  enquiries: EnquiryRecord[];
  settings: StoreSettings;
  nextOrderId: number;
  nextEnquiryId: number;
}

const g = globalThis as unknown as { __poedagarStore?: MemoryStore; __pgPool?: Pool };

function getMemoryStore(): MemoryStore {
  if (!g.__poedagarStore) {
    g.__poedagarStore = {
      products: structuredClone(SEED_PRODUCTS),
      orders: [],
      enquiries: [],
      settings: {
        businessName: 'POEDAGAR Horology',
        supportEmail: 'concierge@poedagar-horology.example',
        demoPricingActive: false,
        gatewayProvider: 'not_configured',
        gatewayEnabled: false,
        codEnabled: false,
        shippingChargePaise: 0,
        freeShippingThresholdPaise: 0,
        estimatedDeliveryDays: '3-5 business days',
        whatsappNumber: '',
      },
      nextOrderId: 1,
      nextEnquiryId: 1,
    };
  }
  return g.__poedagarStore;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getPool(): Pool | null {
  if (!isDatabaseConfigured()) return null;
  if (!g.__pgPool) {
    g.__pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false },
    });
  }
  return g.__pgPool;
}

export async function listProducts(includeArchived = false): Promise<ProductRecord[]> {
  const pool = getPool();
  if (!pool) {
    const items = getMemoryStore().products;
    return includeArchived ? items : items.filter((p) => !p.isArchived);
  }
  const res = await pool.query(
    `SELECT * FROM products ${includeArchived ? '' : 'WHERE is_archived = FALSE'} ORDER BY edition_index ASC`
  );
  if (res.rows.length === 0) return SEED_PRODUCTS;
  return res.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    index: r.edition_index,
    name: r.name,
    subtitle: r.subtitle,
    tagline: r.tagline,
    editorialStory: r.editorial_story,
    dialColor: r.dial_color,
    bezelFinish: r.bezel_finish,
    braceletFinish: r.bracelet_finish,
    accentHex: r.accent_hex,
    pricePaise: Number(r.price_paise),
    discountPaise: Number(r.discount_paise),
    isDemoPrice: Boolean(r.is_demo_price),
    stockQty: Number(r.stock_qty),
    isArchived: Boolean(r.is_archived),
    image: r.primary_image,
    gallery: r.gallery_json ?? [],
    complication: r.specs_json?.find?.((s: { label: string }) => s.label === 'Complication')?.value ?? 'Date Aperture',
    macroHighlights: r.macro_highlights_json ?? [],
    specs: r.specs_json ?? [],
    specDisclaimer: r.spec_disclaimer ?? undefined,
  }));
}

export async function upsertProduct(input: Partial<ProductRecord> & { id: string }): Promise<ProductRecord> {
  const store = getMemoryStore();
  const idx = store.products.findIndex((p) => p.id === input.id);
  const base = idx >= 0 ? store.products[idx] : SEED_PRODUCTS[0];
  const updated: ProductRecord = {
    ...base,
    ...input,
    pricePaise: Math.max(0, Math.round(input.pricePaise ?? base.pricePaise)),
    discountPaise: Math.max(0, Math.round(input.discountPaise ?? base.discountPaise)),
    stockQty: Math.max(0, Math.round(input.stockQty ?? base.stockQty)),
  };
  if (idx >= 0) store.products[idx] = updated;
  else store.products.push(updated);

  const pool = getPool();
  if (pool) {
    await pool.query(
      `INSERT INTO products (id, slug, edition_index, name, subtitle, tagline, editorial_story, dial_color, bezel_finish, bracelet_finish, accent_hex, price_paise, discount_paise, is_demo_price, stock_qty, is_archived, primary_image, gallery_json, specs_json, macro_highlights_json, spec_disclaimer, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,NOW())
       ON CONFLICT (id) DO UPDATE SET
         name=EXCLUDED.name, subtitle=EXCLUDED.subtitle, price_paise=EXCLUDED.price_paise,
         discount_paise=EXCLUDED.discount_paise, is_demo_price=EXCLUDED.is_demo_price,
         stock_qty=EXCLUDED.stock_qty, is_archived=EXCLUDED.is_archived,
         primary_image=EXCLUDED.primary_image, gallery_json=EXCLUDED.gallery_json, updated_at=NOW()`,
      [
        updated.id,
        updated.slug,
        updated.index,
        updated.name,
        updated.subtitle,
        updated.tagline,
        updated.editorialStory,
        updated.dialColor,
        updated.bezelFinish,
        updated.braceletFinish,
        updated.accentHex,
        updated.pricePaise,
        updated.discountPaise,
        updated.isDemoPrice,
        updated.stockQty,
        updated.isArchived,
        updated.image,
        JSON.stringify(updated.gallery),
        JSON.stringify(updated.specs),
        JSON.stringify(updated.macroHighlights),
        updated.specDisclaimer ?? null,
      ]
    );
  }
  return updated;
}

export async function listOrders(): Promise<OrderRecord[]> {
  const pool = getPool();
  if (!pool) return getMemoryStore().orders;
  const res = await pool.query(`SELECT * FROM orders ORDER BY created_at DESC`);
  const orders: OrderRecord[] = [];
  for (const r of res.rows) {
    const itemsRes = await pool.query(`SELECT * FROM order_items WHERE order_id = $1`, [r.id]);
    orders.push({
      id: r.id,
      orderCode: r.order_code,
      customerName: r.customer_name,
      customerEmail: r.customer_email,
      customerMobile: r.customer_mobile,
      shippingAddress: r.shipping_address,
      billingAddress: r.billing_address,
      indianPin: r.indian_pin,
      indianState: r.indian_state,
      subtotalPaise: Number(r.subtotal_paise),
      discountPaise: Number(r.discount_paise),
      totalPaise: Number(r.total_paise),
      status: r.status,
      paymentMethod: r.payment_method,
      isDemoOrder: Boolean(r.is_demo_order),
      items: itemsRes.rows.map((it) => ({
        productId: it.product_id,
        productName: it.product_name,
        unitPricePaise: Number(it.unit_price_paise),
        quantity: Number(it.quantity),
      })),
      createdAt: new Date(r.created_at).toISOString(),
    });
  }
  return orders;
}

export async function createOrder(
  payload: Omit<OrderRecord, 'id' | 'orderCode' | 'createdAt' | 'status'>
): Promise<OrderRecord> {
  const store = getMemoryStore();
  const orderCode = `PG-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const record: OrderRecord = {
    ...payload,
    id: store.nextOrderId++,
    orderCode,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  // Decrement stock in memory store
  for (const it of record.items) {
    const prod = store.products.find((p) => p.id === it.productId);
    if (prod) prod.stockQty = Math.max(0, prod.stockQty - it.quantity);
  }
  store.orders.unshift(record);

  const pool = getPool();
  if (pool) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const custRes = await client.query(
        `INSERT INTO customers (full_name, email, mobile) VALUES ($1, $2, $3) RETURNING id`,
        [record.customerName, record.customerEmail, record.customerMobile]
      );
      const ordRes = await client.query(
        `INSERT INTO orders (order_code, customer_id, customer_name, customer_email, customer_mobile, shipping_address, billing_address, indian_pin, indian_state, subtotal_paise, discount_paise, total_paise, status, payment_method, is_demo_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending',$13,$14) RETURNING id, created_at`,
        [
          orderCode,
          custRes.rows[0].id,
          record.customerName,
          record.customerEmail,
          record.customerMobile,
          record.shippingAddress,
          record.billingAddress,
          record.indianPin,
          record.indianState,
          record.subtotalPaise,
          record.discountPaise,
          record.totalPaise,
          record.paymentMethod,
          record.isDemoOrder,
        ]
      );
      const orderId = ordRes.rows[0].id;
      for (const it of record.items) {
        const stockRes = await client.query(
          `SELECT stock_qty, name FROM products WHERE id = $1 FOR UPDATE`,
          [it.productId]
        );
        const available = Number(stockRes.rows[0]?.stock_qty ?? 0);
        if (stockRes.rows.length === 0 || available < it.quantity) {
          throw new Error(`Insufficient stock for ${it.productName} (${available} available).`);
        }
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_name, unit_price_paise, quantity) VALUES ($1,$2,$3,$4,$5)`,
          [orderId, it.productId, it.productName, it.unitPricePaise, it.quantity]
        );
        await client.query(
          `UPDATE products SET stock_qty = stock_qty - $1, updated_at = NOW() WHERE id = $2`,
          [it.quantity, it.productId]
        );
      }
      await client.query('COMMIT');
      record.id = orderId;
      record.createdAt = new Date(ordRes.rows[0].created_at).toISOString();
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }
  return record;
}

export async function updateOrderStatus(orderCode: string, status: OrderStatus): Promise<OrderRecord | null> {
  const store = getMemoryStore();
  const found = store.orders.find((o) => o.orderCode === orderCode);
  if (found) found.status = status;

  const pool = getPool();
  if (pool) {
    await pool.query(`UPDATE orders SET status = $1, updated_at = NOW() WHERE order_code = $2`, [
      status,
      orderCode,
    ]);
  }
  return found ?? null;
}

export async function listEnquiries(): Promise<EnquiryRecord[]> {
  const pool = getPool();
  if (!pool) return getMemoryStore().enquiries;
  const res = await pool.query(`SELECT * FROM concierge_enquiries ORDER BY created_at DESC`);
  return res.rows.map((r) => ({
    id: r.id,
    productName: r.product_name,
    customerName: r.customer_name,
    customerEmail: r.customer_email,
    customerMobile: r.customer_mobile ?? undefined,
    message: r.message ?? undefined,
    status: r.status,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

export async function createEnquiry(
  input: Omit<EnquiryRecord, 'id' | 'status' | 'createdAt'>
): Promise<EnquiryRecord> {
  const store = getMemoryStore();
  const rec: EnquiryRecord = {
    ...input,
    id: store.nextEnquiryId++,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  store.enquiries.unshift(rec);

  const pool = getPool();
  if (pool) {
    const res = await pool.query(
      `INSERT INTO concierge_enquiries (product_name, customer_name, customer_email, customer_mobile, message)
       VALUES ($1,$2,$3,$4,$5) RETURNING id, created_at`,
      [rec.productName, rec.customerName, rec.customerEmail, rec.customerMobile ?? null, rec.message ?? null]
    );
    rec.id = res.rows[0].id;
    rec.createdAt = new Date(res.rows[0].created_at).toISOString();
  }
  return rec;
}

export async function updateEnquiryStatus(
  id: number,
  status: EnquiryRecord['status']
): Promise<EnquiryRecord | null> {
  const store = getMemoryStore();
  const found = store.enquiries.find((e) => e.id === id);
  if (found) found.status = status;
  const pool = getPool();
  if (pool) {
    await pool.query(`UPDATE concierge_enquiries SET status = $1 WHERE id = $2`, [status, id]);
  }
  return found ?? null;
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const pool = getPool();
  if (!pool) return getMemoryStore().settings;
  const res = await pool.query(`SELECT * FROM store_settings WHERE id = 1`);
  if (res.rows.length === 0) return getMemoryStore().settings;
  const r = res.rows[0];
  return {
    businessName: r.business_name,
    supportEmail: r.support_email,
    demoPricingActive: Boolean(r.demo_pricing_active),
    gatewayProvider: r.gateway_provider,
    gatewayEnabled: Boolean(r.gateway_enabled),
    codEnabled: Boolean(r.cod_enabled),
    shippingChargePaise: Number(r.shipping_charge_paise ?? 0),
    freeShippingThresholdPaise: Number(r.free_shipping_threshold_paise ?? 0),
    estimatedDeliveryDays: String(r.estimated_delivery_days ?? '3-5 business days'),
    whatsappNumber: String(r.whatsapp_number ?? ''),
  };
}

export async function updateStoreSettings(patch: Partial<StoreSettings>): Promise<StoreSettings> {
  const store = getMemoryStore();
  store.settings = { ...store.settings, ...patch };
  const pool = getPool();
  if (pool) {
    const s = store.settings;
    await pool.query(
      `INSERT INTO store_settings (id, business_name, support_email, demo_pricing_active, gateway_provider, gateway_enabled, cod_enabled, shipping_charge_paise, free_shipping_threshold_paise, estimated_delivery_days, whatsapp_number, updated_at)
       VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
       ON CONFLICT (id) DO UPDATE SET
         business_name=EXCLUDED.business_name, support_email=EXCLUDED.support_email,
         demo_pricing_active=EXCLUDED.demo_pricing_active, gateway_provider=EXCLUDED.gateway_provider,
         gateway_enabled=EXCLUDED.gateway_enabled, cod_enabled=EXCLUDED.cod_enabled,
         shipping_charge_paise=EXCLUDED.shipping_charge_paise,
         free_shipping_threshold_paise=EXCLUDED.free_shipping_threshold_paise,
         estimated_delivery_days=EXCLUDED.estimated_delivery_days,
         whatsapp_number=EXCLUDED.whatsapp_number, updated_at=NOW()`,
      [
        s.businessName,
        s.supportEmail,
        s.demoPricingActive,
        s.gatewayProvider,
        s.gatewayEnabled,
        s.codEnabled,
        s.shippingChargePaise ?? 0,
        s.freeShippingThresholdPaise ?? 0,
        s.estimatedDeliveryDays ?? '3-5 business days',
        s.whatsappNumber ?? '',
      ]
    );
  }
  return store.settings;
}
