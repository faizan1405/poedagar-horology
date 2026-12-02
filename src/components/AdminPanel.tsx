import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Check,
  Database,
  Lock,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { WATCH_COLLECTION, type WatchEdition } from '../data/watches';
import { formatInr } from '../lib/currency';
import { AdminProductModal } from './AdminProductModal';
import { AdminCustomersTab, type AdminCustomer } from './AdminCustomersTab';

interface OrderItem {
  productId: string;
  productName: string;
  unitPricePaise: number;
  quantity: number;
}

interface AdminOrder {
  id: number;
  orderCode: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  shippingAddress: string;
  indianPin: string;
  indianState: string;
  totalPaise: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  isDemoOrder: boolean;
  items: OrderItem[];
  createdAt: string;
}

interface AdminEnquiry {
  id: number;
  productName: string;
  customerName: string;
  customerEmail: string;
  customerMobile?: string;
  message?: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}

interface StoreSettings {
  businessName: string;
  supportEmail: string;
  demoPricingActive: boolean;
  gatewayProvider: string;
  gatewayEnabled: boolean;
  codEnabled: boolean;
  shippingChargePaise?: number;
  freeShippingThresholdPaise?: number;
  estimatedDeliveryDays?: string;
  whatsappNumber?: string;
}

interface AdminPanelProps {
  onBackStorefront: () => void;
  onProductsChanged: (products: WatchEdition[]) => void;
}

type AdminTab = 'overview' | 'products' | 'orders' | 'customers' | 'enquiries' | 'settings';

export function AdminPanel({ onBackStorefront, onProductsChanged }: AdminPanelProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [health, setHealth] = useState<{
    dbConfigured: boolean;
    adminPasswordConfigured: boolean;
    mode: string;
  }>({ dbConfigured: false, adminPasswordConfigured: false, mode: 'preview_memory' });

  const [tab, setTab] = useState<AdminTab>('overview');
  const [products, setProducts] = useState<WatchEdition[]>(WATCH_COLLECTION);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [modalProduct, setModalProduct] = useState<WatchEdition | null | undefined>(undefined);
  const [settings, setSettings] = useState<StoreSettings>({
    businessName: 'POEDAGAR Horology',
    supportEmail: 'concierge@poedagar-horology.example',
    demoPricingActive: false,
    gatewayProvider: 'not_configured',
    gatewayEnabled: false,
    codEnabled: false,
  });
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSaveToast(msg);
    window.setTimeout(() => setSaveToast(null), 2500);
  };

  const loadAdminData = useCallback(async () => {
    try {
      const [hRes, pRes, oRes, cRes, eRes, sRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/products?includeArchived=1'),
        fetch('/api/orders'),
        fetch('/api/customers'),
        fetch('/api/enquiries'),
        fetch('/api/settings'),
      ]);
      if (hRes.ok) setHealth(await hRes.json());
      if (pRes.ok) {
        const d = await pRes.json();
        setProducts(d.products);
        onProductsChanged(d.products.filter((p: WatchEdition) => !p.isArchived));
      }
      if (oRes.ok) setOrders((await oRes.json()).orders);
      if (cRes.ok) setCustomers((await cRes.json()).customers);
      if (eRes.ok) setEnquiries((await eRes.json()).enquiries);
      if (sRes.ok) setSettings((await sRes.json()).settings);
    } catch {
      // static preview fallback
    }
  }, [onProductsChanged]);

  useEffect(() => {
    (async () => {
      try {
        const [aRes, hRes] = await Promise.all([fetch('/api/admin/auth'), fetch('/api/health')]);
        if (hRes.ok) setHealth(await hRes.json());
        if (aRes.ok) {
          const data = await aRes.json();
          if (data.authenticated) {
            setAuthenticated(true);
            await loadAdminData();
          }
        }
      } catch {
        // offline/static preview
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setAuthenticated(true);
        setPassword('');
        await loadAdminData();
        return;
      }
      const err = await res.json().catch(() => ({}));
      setAuthError(
        err.error ||
          'Admin authentication is disabled until ADMIN_PASSWORD and SESSION_SECRET are configured.'
      );
    } catch {
      setAuthError('Unable to reach authentication server.');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } catch {
      // ignore
    }
    setAuthenticated(false);
  };

  const handleProductUpdate = async (prod: WatchEdition) => {
    try {
      const res = await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prod),
      });
      if (res.ok) {
        await loadAdminData();
        showToast(`Saved ${prod.name}`);
        return;
      }
    } catch {
      // local fallback
    }
    const next = products.map((p) => (p.id === prod.id ? prod : p));
    setProducts(next);
    onProductsChanged(next.filter((p) => !p.isArchived));
    showToast(`Updated ${prod.name} (local preview)`);
  };

  const handleOrderStatus = async (orderCode: string, status: AdminOrder['status']) => {
    try {
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderCode, status }),
      });
      await loadAdminData();
    } catch {
      setOrders((prev) => prev.map((o) => (o.orderCode === orderCode ? { ...o, status } : o)));
    }
    showToast(`Order ${orderCode} → ${status}`);
  };

  const handleEnquiryStatus = async (id: number, status: AdminEnquiry['status']) => {
    try {
      await fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      await loadAdminData();
    } catch {
      setEnquiries((prev) => prev.map((en) => (en.id === id ? { ...en, status } : en)));
    }
    showToast(`Enquiry #${id} → ${status}`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
    } catch {
      // ignore
    }
    showToast('Store settings saved');
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F2EA] text-[#17171A]">
        <span className="font-mono-tech text-xs tracking-[0.2em] uppercase">
          Verifying Admin Session...
        </span>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F2EA] px-5 pt-20 text-[#17171A]">
        <div className="w-full max-w-md border border-[#17171A]/15 bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs tracking-[0.2em] text-[#8B6524] uppercase">
              POEDAGAR · Admin Portal
            </span>
            <Lock className="h-4 w-4 text-[#8B6524]" />
          </div>
          <h1 className="font-display mt-3 text-4xl font-normal">Protected Sign In</h1>
          <p className="mt-2 text-xs leading-relaxed text-[#5A554C]">
            Sign in to manage INR pricing, stock inventory, Indian orders, concierge enquiries, and store settings.
          </p>

          {!health.adminPasswordConfigured && (
            <div className="mt-4 border border-[#8B6524]/40 bg-[#EAE3D5] p-3 text-[13px] text-[#17171A]">
              <span className="font-mono-tech font-semibold text-[#8B6524]">ADMIN LOCKED (PREVIEW MODE):</span>{' '}
              Configure <code>ADMIN_PASSWORD</code> and <code>SESSION_SECRET</code> in Vercel Environment Variables to enable admin sign-in.
            </div>
          )}

          {authError && (
            <div className="mt-4 border border-red-700/30 bg-red-50 px-3 py-2 text-xs text-red-800">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-[13px] tracking-[0.14em] text-[#5A554C] uppercase">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="mt-1.5 w-full border border-[#17171A]/20 bg-[#F6F2EA] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B6524]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#5A554C] uppercase">Shipping Charge (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={Math.round((settings.shippingChargePaise ?? 0) / 100)}
                  onChange={(e) =>
                    setSettings({ ...settings, shippingChargePaise: Math.max(0, Number(e.target.value)) * 100 })
                  }
                  className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A554C] uppercase">Free Shipping Threshold (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={Math.round((settings.freeShippingThresholdPaise ?? 0) / 100)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      freeShippingThresholdPaise: Math.max(0, Number(e.target.value)) * 100,
                    })
                  }
                  className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A554C] uppercase">Estimated Delivery</label>
                <input
                  type="text"
                  value={settings.estimatedDeliveryDays ?? '3-5 business days'}
                  onChange={(e) => setSettings({ ...settings, estimatedDeliveryDays: e.target.value })}
                  className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A554C] uppercase">WhatsApp Concierge Number</label>
                <input
                  type="text"
                  placeholder="919876543210"
                  value={settings.whatsappNumber ?? ''}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.gatewayEnabled}
                onChange={(e) => setSettings({ ...settings, gatewayEnabled: e.target.checked })}
                className="accent-[#8B6524]"
              />
              <span>Enable Online Payment Gateway (Only after owner credentials &amp; approval)</span>
            </label>
            <button
              type="submit"
              className="w-full bg-[#17171A] py-3.5 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase transition-colors hover:bg-[#2B2B30]"
            >
              Sign In to Admin
            </button>
          </form>

          <button
            type="button"
            onClick={onBackStorefront}
            className="mt-5 inline-flex items-center gap-2 text-xs text-[#5A554C] hover:text-[#17171A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </div>
    );
  }

  const totalRevenuePaise = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalPaise, 0);
  const totalStock = products.reduce((sum, p) => sum + (p.isArchived ? 0 : p.stockQty), 0);

  return (
    <div className="min-h-screen bg-[#F6F2EA] pt-8 pb-20 text-[#17171A]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Top Admin Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#17171A]/12 pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="font-mono-tech flex items-center gap-2 text-xs tracking-[0.2em] text-[#8B6524] uppercase">
              <Database className="h-3.5 w-3.5" />
              <span>
                Backend Mode: {health.dbConfigured ? 'PostgreSQL Connected' : 'Preview Memory (Add DATABASE_URL in Vercel)'}
              </span>
            </div>
            <h1 className="font-display mt-2 text-4xl font-normal">POEDAGAR Admin Console</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBackStorefront}
              className="inline-flex items-center gap-2 border border-[#17171A]/20 bg-white px-4 py-2 text-xs uppercase hover:border-[#8B6524]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Storefront</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 border border-[#17171A]/20 bg-[#17171A] px-4 py-2 text-xs text-[#F6F2EA] uppercase hover:bg-[#2B2B30]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#C9A96E]" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {!health.dbConfigured && (
          <div className="mt-5 flex items-start gap-3 border border-[#8B6524]/40 bg-[#EAE3D5] p-4 text-xs text-[#17171A]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6524]" />
            <div>
              <strong>PostgreSQL Not Yet Provisioned:</strong> Add <code>DATABASE_URL</code>,{' '}
              <code>ADMIN_PASSWORD</code>, and <code>SESSION_SECRET</code> in Vercel Environment Variables and run{' '}
              <code>db/schema.sql</code> to enable permanent cross-instance database persistence.
            </div>
          </div>
        )}

        {saveToast && (
          <div className="font-mono-tech mt-4 inline-flex items-center gap-2 border border-[#8B6524] bg-white px-4 py-2 text-xs text-[#17171A]">
            <Check className="h-3.5 w-3.5 text-[#8B6524]" />
            <span>{saveToast}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-[#17171A]/12 pb-4">
          {(
            [
              { id: 'overview', label: 'Overview', icon: Database },
              { id: 'products', label: 'Products & INR Pricing', icon: Package },
              { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
              { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
              { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: Users },
              { id: 'settings', label: 'Store Settings', icon: Settings },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 border px-4 py-2 text-xs tracking-[0.12em] uppercase transition-colors ${
                  active
                    ? 'border-[#8B6524] bg-[#8B6524] text-[#F6F2EA]'
                    : 'border-[#17171A]/15 bg-white text-[#5A554C] hover:text-[#17171A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {tab === 'overview' && (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#17171A]/12 bg-white p-6">
              <div className="font-mono-tech text-xs tracking-[0.18em] text-[#8B6524] uppercase">
                Total Orders
              </div>
              <div className="font-display mt-2 text-4xl">{orders.length}</div>
            </div>
            <div className="border border-[#17171A]/12 bg-white p-6">
              <div className="font-mono-tech text-xs tracking-[0.18em] text-[#8B6524] uppercase">
                Order Volume (INR)
              </div>
              <div className="font-display mt-2 text-4xl">{formatInr(totalRevenuePaise)}</div>
            </div>
            <div className="border border-[#17171A]/12 bg-white p-6">
              <div className="font-mono-tech text-xs tracking-[0.18em] text-[#8B6524] uppercase">
                Active Stock Units
              </div>
              <div className="font-display mt-2 text-4xl">{totalStock}</div>
            </div>
            <div className="border border-[#17171A]/12 bg-white p-6">
              <div className="font-mono-tech text-xs tracking-[0.18em] text-[#8B6524] uppercase">
                Concierge Enquiries
              </div>
              <div className="font-display mt-2 text-4xl">{enquiries.length}</div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="mt-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl">Catalog, INR Pricing &amp; Inventory</h2>
              <button
                type="button"
                onClick={() => setModalProduct(null)}
                className="inline-flex items-center gap-2 bg-[#17171A] px-4 py-2 text-xs text-[#F6F2EA] uppercase"
              >
                <Plus className="h-3.5 w-3.5 text-[#C9A96E]" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="space-y-4">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="grid grid-cols-1 items-center gap-4 border border-[#17171A]/12 bg-white p-5 lg:grid-cols-12"
                >
                  <div className="flex items-center gap-4 lg:col-span-4">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="h-16 w-16 border border-[#17171A]/10 object-cover"
                    />
                    <div>
                      <div className="font-display text-xl">{prod.name}</div>
                      <div className="font-mono-tech text-[13px] text-[#5A554C]">
                        {prod.slug} {prod.isArchived ? '· ARCHIVED' : ''}
                      </div>
                      <button
                        type="button"
                        onClick={() => setModalProduct(prod)}
                        className="font-mono-tech mt-1.5 border border-[#8B6524]/40 px-2.5 py-1 text-xs text-[#8B6524] uppercase hover:bg-[#8B6524] hover:text-white"
                      >
                        Edit Details &amp; Gallery ({prod.gallery.length})
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 lg:col-span-5">
                    <div>
                      <label className="block text-xs text-[#5A554C] uppercase">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        value={Math.round(prod.pricePaise / 100)}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value)) * 100;
                          setProducts((prev) =>
                            prev.map((p) => (p.id === prod.id ? { ...p, pricePaise: val } : p))
                          );
                        }}
                        className="font-mono-tech mt-1 w-full border border-[#17171A]/20 px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5A554C] uppercase">
                        Discount (₹)
                      </label>
                      <input
                        type="number"
                        value={Math.round(prod.discountPaise / 100)}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value)) * 100;
                          setProducts((prev) =>
                            prev.map((p) => (p.id === prod.id ? { ...p, discountPaise: val } : p))
                          );
                        }}
                        className="font-mono-tech mt-1 w-full border border-[#17171A]/20 px-2.5 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#5A554C] uppercase">
                        Stock Qty
                      </label>
                      <input
                        type="number"
                        value={prod.stockQty}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value));
                          setProducts((prev) =>
                            prev.map((p) => (p.id === prod.id ? { ...p, stockQty: val } : p))
                          );
                        }}
                        className="font-mono-tech mt-1 w-full border border-[#17171A]/20 px-2.5 py-1.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 lg:col-span-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleProductUpdate({ ...prod, isArchived: !prod.isArchived })
                      }
                      className="inline-flex items-center gap-1.5 border border-[#17171A]/20 px-3 py-2 text-[13px] uppercase hover:border-[#8B6524]"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      <span>{prod.isArchived ? 'Restore' : 'Archive'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProductUpdate(prod)}
                      className="bg-[#17171A] px-4 py-2 text-[13px] text-[#F6F2EA] uppercase hover:bg-[#8B6524]"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="mt-8 space-y-4">
            <h2 className="font-display text-2xl">Indian Orders Management</h2>
            {orders.length === 0 ? (
              <div className="border border-[#17171A]/12 bg-white p-8 text-sm text-[#5A554C]">
                No orders recorded yet. Submit an order via the Cart Drawer to test live order creation.
              </div>
            ) : (
              orders.map((ord) => (
                <div key={ord.orderCode} className="border border-[#17171A]/12 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="font-mono-tech text-xs font-semibold text-[#8B6524]">
                        {ord.orderCode}
                      </span>
                      <div className="mt-1 text-sm font-medium">
                        {ord.customerName} · +91 {ord.customerMobile} · {ord.customerEmail}
                      </div>
                      <div className="mt-1 text-xs text-[#5A554C]">
                        {ord.shippingAddress}, {ord.indianState} — {ord.indianPin}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech text-base font-medium">
                        {formatInr(ord.totalPaise)}
                      </span>
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          handleOrderStatus(ord.orderCode, e.target.value as AdminOrder['status'])
                        }
                        className="font-mono-tech border border-[#17171A]/20 bg-[#F6F2EA] px-3 py-1.5 text-xs uppercase"
                      >
                        {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'customers' && (
          <div className="mt-8">
            <AdminCustomersTab customers={customers} />
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="mt-8 space-y-4">
            <h2 className="font-display text-2xl">Customer Concierge Enquiries</h2>
            {enquiries.length === 0 ? (
              <div className="border border-[#17171A]/12 bg-white p-8 text-sm text-[#5A554C]">
                No concierge enquiries submitted yet.
              </div>
            ) : (
              enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="flex flex-wrap items-center justify-between gap-4 border border-[#17171A]/12 bg-white p-5"
                >
                  <div>
                    <div className="font-mono-tech text-[13px] text-[#8B6524]">
                      {enq.productName}
                    </div>
                    <div className="mt-1 text-sm font-medium">
                      {enq.customerName} · {enq.customerEmail}{' '}
                      {enq.customerMobile ? `· +91 ${enq.customerMobile}` : ''}
                    </div>
                    {enq.message && <p className="mt-1 text-xs text-[#5A554C]">{enq.message}</p>}
                  </div>
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      handleEnquiryStatus(enq.id, e.target.value as AdminEnquiry['status'])
                    }
                    className="font-mono-tech border border-[#17171A]/20 bg-[#F6F2EA] px-3 py-1.5 text-xs uppercase"
                  >
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="mt-8 max-w-xl space-y-4 border border-[#17171A]/12 bg-white p-6"
          >
            <h2 className="font-display text-2xl">Store &amp; Payment Readiness Settings</h2>
            <div>
              <label className="block text-[13px] text-[#5A554C] uppercase">Business Name</label>
              <input
                type="text"
                value={settings.businessName}
                onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                className="mt-1 w-full border border-[#17171A]/20 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#5A554C] uppercase">Support Email</label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="mt-1 w-full border border-[#17171A]/20 px-3.5 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={settings.demoPricingActive}
                onChange={(e) =>
                  setSettings({ ...settings, demoPricingActive: e.target.checked })
                }
                className="accent-[#8B6524]"
              />
              <span>Mark storefront prices as Demo Pricing</span>
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={settings.codEnabled}
                onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })}
                className="accent-[#8B6524]"
              />
              <span>Enable Cash on Delivery (Only after owner policy confirmation)</span>
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#5A554C] uppercase">Shipping Charge (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={Math.round((settings.shippingChargePaise ?? 0) / 100)}
                  onChange={(e) =>
                    setSettings({ ...settings, shippingChargePaise: Math.max(0, Number(e.target.value)) * 100 })
                  }
                  className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A554C] uppercase">Free Shipping Threshold (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={Math.round((settings.freeShippingThresholdPaise ?? 0) / 100)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      freeShippingThresholdPaise: Math.max(0, Number(e.target.value)) * 100,
                    })
                  }
                  className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A554C] uppercase">Estimated Delivery</label>
                <input
                  type="text"
                  value={settings.estimatedDeliveryDays ?? '3-5 business days'}
                  onChange={(e) => setSettings({ ...settings, estimatedDeliveryDays: e.target.value })}
                  className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A554C] uppercase">WhatsApp Concierge Number</label>
                <input
                  type="text"
                  placeholder="919876543210"
                  value={settings.whatsappNumber ?? ''}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  className="mt-1 w-full border border-[#17171A]/15 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.gatewayEnabled}
                onChange={(e) => setSettings({ ...settings, gatewayEnabled: e.target.checked })}
                className="accent-[#8B6524]"
              />
              <span>Enable Online Payment Gateway (Only after owner credentials &amp; approval)</span>
            </label>
            <button
              type="submit"
              className="bg-[#17171A] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase hover:bg-[#8B6524]"
            >
              Save Settings
            </button>
          </form>
        )}
      </div>

      {modalProduct !== undefined && (
        <AdminProductModal
          product={modalProduct}
          onClose={() => setModalProduct(undefined)}
          onSave={async (payload, isNew) => {
            const res = await fetch('/api/products', {
              method: isNew ? 'POST' : 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            if (!res.ok) {
              const err = (await res.json().catch(() => ({}))) as { error?: string };
              throw new Error(err.error || 'Failed to save product');
            }
            await loadAdminData();
            showToast(isNew ? 'Product created & synced' : 'Product & gallery updated');
          }}
        />
      )}
    </div>
  );
}
