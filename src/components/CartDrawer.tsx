import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/cart-context';

export function CartDrawer() {
  const {
    items,
    isOpen,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState('');

  const handleClose = () => {
    if (checkoutStep === 'confirmed') setCheckoutStep('cart');
    closeCart();
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearCart();
    setCheckoutStep('confirmed');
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

            {/* Demo Mode Notice */}
            <div className="border-b border-[#17171A]/10 bg-[#EAE3D5] px-6 py-2.5 text-[11px] text-[#17171A]/80">
              <span className="font-mono-tech font-medium text-[#8B6524] uppercase">Demo Mode:</span>{' '}
              Placeholder pricing is shown for interactive cart &amp; checkout testing; no real payment is processed.
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {checkoutStep === 'confirmed' ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-12 text-center"
                >
                  <CheckCircle2 className="mx-auto h-11 w-11 text-[#8B6524]" />
                  <h3 className="font-display mt-4 text-3xl text-[#17171A]">
                    Demo Order Recorded
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#17171A]/75">
                    Thank you{customerName ? `, ${customerName}` : ''}. Your demonstration order has been logged locally with no payment charged.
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
                  id="demo-checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  className="space-y-4"
                >
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('cart')}
                    className="font-mono-tech text-[11px] tracking-[0.14em] text-[#8B6524] uppercase hover:underline"
                  >
                    ← Back to Bag
                  </button>
                  <h3 className="font-display text-2xl text-[#17171A]">Demo Checkout Details</h3>
                  <div>
                    <label className="block text-[11px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Client Name"
                      className="mt-1.5 w-full border border-[#17171A]/20 bg-white px-3.5 py-2.5 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="client@domain.com"
                      className="mt-1.5 w-full border border-[#17171A]/20 bg-white px-3.5 py-2.5 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] tracking-[0.14em] text-[#17171A]/70 uppercase">
                      Delivery City / Note
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="City & Country"
                      className="mt-1.5 w-full border border-[#17171A]/20 bg-white px-3.5 py-2.5 text-sm text-[#17171A] outline-none focus:border-[#8B6524]"
                    />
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
                              <div className="mt-0.5 text-[11px] text-[#17171A]/65">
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
                              ${(item.demoPriceUsd * item.quantity).toFixed(2)}
                              <span className="ml-1 text-[10px] text-[#17171A]/55">DEMO</span>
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
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#17171A]/75">Demo Subtotal</span>
                  <span className="font-mono-tech text-base font-medium text-[#17171A]">
                    ${subtotal.toFixed(2)} USD
                  </span>
                </div>

                {checkoutStep === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('checkout')}
                    style={{ ['--fill-bg' as string]: '#8B6524' }}
                    className="btn-fill-slide mt-4 w-full bg-[#17171A] py-3.5 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase"
                  >
                    Proceed to Demo Checkout
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="demo-checkout-form"
                    style={{ ['--fill-bg' as string]: '#17171A' }}
                    className="btn-fill-slide mt-4 w-full bg-[#8B6524] py-3.5 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase"
                  >
                    Confirm Demo Order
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
