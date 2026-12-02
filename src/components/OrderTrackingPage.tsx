import { useState } from 'react';
import { ArrowLeft, Printer, RotateCcw, Search, Truck } from 'lucide-react';
import { formatInr } from '../lib/currency';

interface TrackedOrder {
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
  shippingPaise: number;
  totalPaise: number;
  status: string;
  paymentMethod: string;
  courierName: string;
  trackingNumber: string;
  returnStatus: string;
  returnReason: string;
  createdAt: string;
  items: Array<{
    productId: string;
    productName: string;
    unitPricePaise: number;
    quantity: number;
  }>;
}

interface OrderTrackingPageProps {
  onBackHome: () => void;
}

export function OrderTrackingPage({ onBackHome }: OrderTrackingPageProps) {
  const [orderCode, setOrderCode] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnMsg, setReturnMsg] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setReturnMsg(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderCode=${encodeURIComponent(orderCode.trim())}&contact=${encodeURIComponent(contact.trim())}`
      );
      const data = (await res.json()) as { order?: TrackedOrder; error?: string };
      if (!res.ok || !data.order) {
        setOrder(null);
        setError(data.error || 'Order not found.');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Unable to reach order tracking service.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setReturnMsg(null);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: order.orderCode,
          contact: contact.trim(),
          action: 'request_return',
          reason: returnReason.trim(),
        }),
      });
      const data = (await res.json()) as { returnStatus?: string; error?: string };
      if (!res.ok) {
        setReturnMsg(data.error || 'Could not submit return request.');
      } else {
        setOrder({ ...order, returnStatus: data.returnStatus || 'requested', returnReason });
        setReturnMsg('Return request submitted.');
      }
    } catch {
      setReturnMsg('Failed to submit return request.');
    }
  };

  return (
    <section className="min-h-screen bg-[#F6F2EA] pt-28 pb-20 text-[#17171A]">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="font-mono-tech inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#5A554C] uppercase hover:text-[#17171A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </button>

        <div className="mt-6">
          <div className="font-mono-tech text-xs tracking-[0.2em] text-[#8B6524] uppercase">
            Order Lookup &amp; INR Invoice
          </div>
          <h1 className="font-display mt-2 text-4xl font-normal sm:text-5xl">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-[#5A554C]">
            Enter your unique Order ID and the email address or 10-digit mobile number used at checkout.
          </p>
        </div>

        <form
          onSubmit={handleLookup}
          className="mt-8 grid grid-cols-1 gap-3 border border-[#17171A]/12 bg-white p-5 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="Order ID (e.g. PDG-2026-...)"
            className="border border-[#17171A]/15 bg-[#F6F2EA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8B6524]"
          />
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or 10-digit mobile"
            className="border border-[#17171A]/15 bg-[#F6F2EA]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#8B6524]"
          />
          <button
            type="submit"
            disabled={loading}
            className="font-mono-tech inline-flex items-center justify-center gap-2 bg-[#17171A] px-5 py-2.5 text-xs tracking-[0.16em] text-[#F6F2EA] uppercase hover:bg-[#8B6524] disabled:opacity-50"
          >
            <Search className="h-3.5 w-3.5" />
            {loading ? 'Searching...' : 'Track Order'}
          </button>
        </form>

        {error && (
          <div className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-6 border border-[#17171A]/15 bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#17171A]/10 pb-5">
              <div>
                <div className="font-mono-tech text-xs text-[#8B6524] uppercase">
                  Order {order.orderCode}
                </div>
                <h2 className="font-display mt-1 text-2xl">{order.customerName}</h2>
                <div className="mt-1 text-xs text-[#5A554C]">
                  Placed on {new Date(order.createdAt).toLocaleDateString('en-IN')} · Status:{' '}
                  <strong className="text-[#17171A] uppercase">{order.status}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="font-mono-tech inline-flex items-center gap-2 border border-[#17171A]/20 px-4 py-2 text-xs uppercase hover:border-[#8B6524]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print INR Invoice
              </button>
            </div>

            {(order.courierName || order.trackingNumber) && (
              <div className="flex items-center gap-3 border border-[#8B6524]/30 bg-[#F6F2EA] p-4 text-sm">
                <Truck className="h-5 w-5 text-[#8B6524]" />
                <div>
                  <div className="font-mono-tech text-xs text-[#8B6524] uppercase">Shipment Tracking</div>
                  <div className="mt-0.5 text-[#17171A]">
                    {order.courierName || 'Courier'} · Tracking ID:{' '}
                    <span className="font-mono-tech font-semibold">{order.trackingNumber || 'Pending'}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              {order.items.map((it) => (
                <div
                  key={it.productId}
                  className="flex items-center justify-between border-b border-[#17171A]/8 py-2 text-sm"
                >
                  <span>
                    {it.productName} × {it.quantity}
                  </span>
                  <span className="font-mono-tech">{formatInr(it.unitPricePaise * it.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 text-xs text-[#5A554C]">
                <span>Shipping</span>
                <span className="font-mono-tech">
                  {order.shippingPaise > 0 ? formatInr(order.shippingPaise) : 'Free'}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#17171A]/12 pt-3 text-base font-medium">
                <span>Order Total (INR)</span>
                <span className="font-mono-tech text-[#8B6524]">{formatInr(order.totalPaise)}</span>
              </div>
            </div>

            {order.status === 'delivered' && order.returnStatus === 'none' && (
              <form onSubmit={handleRequestReturn} className="border-t border-[#17171A]/10 pt-5">
                <div className="font-mono-tech flex items-center gap-2 text-xs text-[#8B6524] uppercase">
                  <RotateCcw className="h-3.5 w-3.5" />
                  Request Return
                </div>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    required
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    placeholder="Reason for return..."
                    className="flex-1 border border-[#17171A]/15 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="font-mono-tech bg-[#17171A] px-4 py-2 text-xs text-[#F6F2EA] uppercase"
                  >
                    Submit Return
                  </button>
                </div>
              </form>
            )}
            {returnMsg && <div className="text-xs text-[#8B6524]">{returnMsg}</div>}
          </div>
        )}
      </div>
    </section>
  );
}
