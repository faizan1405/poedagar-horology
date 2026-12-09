import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/cart-context';
import { formatInr, INDIAN_STATES } from '../lib/currency';

interface OrderConfirmation {
  orderCode: string;
  totalPaise: number;
  customerName: string;
  indianPin: string;
  indianState: string;
  isDemoOrder: boolean;
  persistedMode: 'api' | 'local_fallback';
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CartDrawer({ onOrderCompleted }: { onOrderCompleted?: () => void }) {
  const {
    items,
    isOpen,
    subtotalPaise,
    discountPaise,
    totalPaise,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [sameBilling, setSameBilling] = useState(true);
  const [billingAddress, setBillingAddress] = useState('');
  const [indianPin, setIndianPin] = useState('');
  const [indianState, setIndianState] = useState<string>('Maharashtra');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  const handleClose = () => {
    if (checkoutStep === 'confirmed') {
      setCheckoutStep('cart');
      setConfirmation(null);
    }
    setErrorMsg(null);
    closeCart();
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const mobileClean = customerMobile.replace(/\D/g, '').slice(-10);
    const pinClean = indianPin.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(mobileClean)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^[1-9]\d{5}$/.test(pinClean)) {
      setErrorMsg('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setSubmitting(true);
    try {
      const rzpCreate = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
        }),
      });
      if (rzpCreate.ok) {
        const rzpData = (await rzpCreate.json()) as {
          keyId: string;
          razorpayOrderId: string;
          amountPaise: number;
          currency: string;
        };
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          setErrorMsg('Unable to load Razorpay Checkout. Please check your connection.');
          return;
        }
        const Rzp = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
        const rzp = new Rzp({
          key: rzpData.keyId,
          amount: rzpData.amountPaise,
          currency: rzpData.currency,
          name: 'POEDAGAR Horology',
          description: 'Timepiece Order',
          order_id: rzpData.razorpayOrderId,
          prefill: {
            name: customerName.trim(),
            email: customerEmail.trim(),
            contact: customerMobile.trim(),
          },
          theme: { color: '#B8924A' },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...response,
                customerName: customerName.trim(),
                customerEmail: customerEmail.trim(),
                customerMobile: customerMobile.trim(),
                shippingAddress: shippingAddress.trim(),
                billingAddress: sameBilling ? shippingAddress.trim() : billingAddress.trim(),
                indianPin: indianPin.trim(),
                indianState,
                items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
              }),
            });
            if (verifyRes.ok) {
              const vData = (await verifyRes.json()) as { orderCode: string; totalPaise: number };
              setConfirmation({
                orderCode: vData.orderCode,
                totalPaise: vData.totalPaise,
                customerName: customerName.trim(),
                indianPin: indianPin.trim(),
                indianState,
                isDemoOrder: false,
                persistedMode: 'api',
              });
              clearCart();
              setCheckoutStep('confirmed');
              onOrderCompleted?.();
            } else {
              setErrorMsg('Payment verification failed. Please contact support.');
            }
          },
        });
        rzp.open();
        return;
      }
    } catch {
      // fall through to standard /api/orders
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerMobile: mobileClean,
          shippingAddress,
          billingAddress: sameBilling ? shippingAddress : billingAddress,
          indianPin: pinClean,
          indianState,
          paymentMethod: 'gateway_pending',
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          order: {
            orderCode: string;
            totalPaise: number;
            customerName: string;
            indianPin: string;
            indianState: string;
            isDemoOrder: boolean;
          };
        };
        setConfirmation({ ...data.order, persistedMode: 'api' });
        clearCart();
        setCheckoutStep('confirmed');
        onOrderCompleted?.();
        return;
      }

      if (res.status === 400 || res.status === 409 || res.status === 503) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMsg(
          err.error ||
            'Order submissions are disabled in Preview Mode until persistent PostgreSQL storage is configured.'
        );
        return;
      }

      setErrorMsg(
        'Preview Mode: Order submissions are disabled until the production /api/orders backend and PostgreSQL database are configured.'
      );
    } catch {
      setErrorMsg(
        'Preview Mode: Unable to reach the order server. Real order submissions are disabled until persistent storage is configured.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#17171A]/15 bg-[#F6F2EA] text-[#17171A] shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#17171A]/12 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-[#8B6524]" />
                <span className="font-display text-2xl font-normal">Your Selection</span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close shopping bag"
                className="p-2 text-[#17171A]/60 transition-colors hover:text-[#17171A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* INR Checkout Notice */}
            <div className="border-b border-[#17171A]/10 bg-[#EAE3D5] px-6 py-2.5 text-[13px] text-[#17171A]/80">
              <span className="font-mono-tech font-medium text-[#8B6524] uppercase">INR (₹) Storefront:</span>{' '}
              Payment gateway &amp; COD await owner activation.
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {checkoutStep === 'confirmed' && confirmation ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-8 text-center"
                >
                  <CheckCircle2 className="mx-auto h-11 w-11 text-[#8B6524]" />
                  <span className="font-mono-tech mt-3 inline-block border border-[#8B6524]/40 bg-[#EAE3D5] px-3 py-1 text-[13px] tracking-[0.16em] text-[#8B6524] uppercase">
                    Order ID · {confirmation.orderCode}
                  </span>
                  <h3 className="font-display mt-3 text-3xl text-[#17171A]">
                    Order Confirmed
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#17171A]/75">
                    Thank you, <span className="font-medium text-[#17171A]">{confirmation.customerName}</span>. Your order for{' '}
                    <span className="font-mono-tech font-medium text-[#17171A]">
                      {formatInr(confirmation.totalPaise)}
                    </span>{' '}
                    ({confirmation.indianState} — {confirmation.indianPin}) has been logged
                    {confirmation.isDemoOrder ? ' with placeholder demo pricing (no payment charged).' : '.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 bg-[#17171A] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase transition-colors hover:bg-[#2B2B30]"
                  >
                    Continue Browsing
                  </button>
                </motion.div>
              ) : items.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-display text-2xl text-[#17171A]/75">Your bag is empty</p>
                  <p className="mt-2 text-xs text-[#17171A]/60">
                    Select any POEDAGAR timepiece from the collection to add it here.
                  </p>
                </div>
              ) : checkoutStep === 'checkout' ? (
                <motion.form
                  key="checkout-form"
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  id="indian-checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  className="space-y-3.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setCheckoutStep('cart');
                    }}
                    className="font-mono-tech text-[13px] tracking-[0.14em] text-[#8B6524] uppercase hover:underline"
                  >
                    ← Back to Bag
                  </button>
                  <h3 className="font-display text-2xl text-[#17171A]">Indian Delivery &amp; Checkout</h3>

                  {errorMsg && (
                    <div className="border border-red-700/30 bg-red-50 px-3 py-2 text-xs text-red-800">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block text-[13px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="mt-1 w-full border border-[#17171A]/20 bg-white px-3.5 py-2 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[13px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="name@example.in"
                        className="mt-1 w-full border border-[#17171A]/20 bg-white px-3.5 py-2 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                        Mobile (+91) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerMobile}
                        onChange={(e) => setCustomerMobile(e.target.value)}
                        placeholder="9876543210"
                        className="mt-1 w-full border border-[#17171A]/20 bg-white px-3.5 py-2 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                      Shipping Address *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="House / Flat, Street, Locality, City"
                      className="mt-1 w-full border border-[#17171A]/20 bg-white px-3.5 py-2 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={indianPin}
                        onChange={(e) => setIndianPin(e.target.value)}
                        placeholder="400001"
                        className="font-mono-tech mt-1 w-full border border-[#17171A]/20 bg-white px-3.5 py-2 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                        State *
                      </label>
                      <select
                        value={indianState}
                        onChange={(e) => setIndianState(e.target.value)}
                        className="mt-1 w-full border border-[#17171A]/20 bg-white px-2.5 py-2 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 pt-1 text-xs text-[#17171A]/80">
                    <input
                      type="checkbox"
                      checked={sameBilling}
                      onChange={(e) => setSameBilling(e.target.checked)}
                      className="accent-[#8B6524]"
                    />
                    <span>Billing address same as shipping address</span>
                  </label>

                  {!sameBilling && (
                    <div>
                      <label className="block text-[13px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                        Billing Address *
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={billingAddress}
                        onChange={(e) => setBillingAddress(e.target.value)}
                        placeholder="Billing street, city, PIN"
                        className="mt-1 w-full border border-[#17171A]/20 bg-white px-3.5 py-2 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                      />
                    </div>
                  )}

                  <div className="flex items-start gap-2 border border-[#17171A]/12 bg-[#EAE3D5]/70 p-3 text-[13px] text-[#5A554C]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8B6524]" />
                    <span>
                      Online Payment Gateway &amp; Cash on Delivery are staged and awaiting owner gateway credentials &amp; policy confirmation. No real charge is collected.
                    </span>
                  </div>
                </motion.form>
              ) : (
                <ul className="space-y-5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="flex gap-4 border-b border-[#17171A]/10 pb-5"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-20 w-20 shrink-0 border border-[#17171A]/10 bg-[#17171A] object-cover"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-display text-lg leading-tight text-[#17171A]">
                                {item.name}
                              </div>
                              <div className="mt-0.5 text-[13px] text-[#17171A]/65">
                                {item.subtitle}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="p-1 text-[#17171A]/45 transition-colors hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#17171A]/20 bg-white">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, -1)}
                                aria-label={`Decrease ${item.name} quantity`}
                                className="px-2.5 py-1 text-[#17171A] hover:bg-[#EAE3D5]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="font-mono-tech px-3 text-xs text-[#17171A]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, 1)}
                                aria-label={`Increase ${item.name} quantity`}
                                className="px-2.5 py-1 text-[#17171A] hover:bg-[#EAE3D5]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <div className="font-mono-tech text-xs font-medium text-[#17171A]">
                              {formatInr((item.pricePaise - item.discountPaise) * item.quantity)}
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Drawer Footer */}
            {items.length > 0 && checkoutStep !== 'confirmed' && (
              <div className="border-t border-[#17171A]/12 bg-[#EAE3D5]/70 px-6 py-5">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[#5A554C]">
                    <span>Subtotal</span>
                    <span className="font-mono-tech text-[#17171A]">{formatInr(subtotalPaise)}</span>
                  </div>
                  {discountPaise > 0 && (
                    <div className="flex items-center justify-between text-[#8B6524]">
                      <span>Edition Discount</span>
                      <span className="font-mono-tech">−{formatInr(discountPaise)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1 text-sm font-medium text-[#17171A]">
                    <span>Order Total</span>
                    <span className="font-mono-tech text-base">{formatInr(totalPaise)}</span>
                  </div>
                </div>

                {checkoutStep === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('checkout')}
                    style={{ ['--fill-bg' as string]: '#8B6524' }}
                    className="btn-fill-slide mt-4 w-full bg-[#17171A] py-3.5 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase"
                  >
                    Proceed to Indian Checkout
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    form="indian-checkout-form"
                    style={{ ['--fill-bg' as string]: '#17171A' }}
                    className="btn-fill-slide mt-4 w-full bg-[#8B6524] py-3.5 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase disabled:opacity-60"
                  >
                    {submitting ? 'Validating Order...' : `Place Order (${formatInr(totalPaise)})`}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
