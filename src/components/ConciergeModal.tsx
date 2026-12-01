import { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { WATCH_COLLECTION } from '../data/watches';

interface ConciergeModalProps {
  isOpen: boolean;
  initialWatch?: string;
  onClose: () => void;
}

export function ConciergeModal({ isOpen, initialWatch, onClose }: ConciergeModalProps) {
  const [selectedEdition, setSelectedEdition] = useState(
    initialWatch || WATCH_COLLECTION[0].name
  );
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: selectedEdition,
          customerName,
          customerEmail,
          customerMobile,
          message,
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        return;
      }
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorMsg(
        err.error ||
          'Enquiry submissions are disabled in Preview Mode until persistent PostgreSQL storage is configured.'
      );
    } catch {
      setErrorMsg(
        'Preview Mode: Enquiry submissions are disabled until the production backend and PostgreSQL database are configured.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="POEDAGAR Private Concierge"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md border border-[#C9A96E]/35 bg-[#17171A] p-6 text-[#F6F2EA] sm:p-8">
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            onClose();
          }}
          aria-label="Close concierge modal"
          className="absolute top-4 right-4 p-2 text-[#D8D2C7]/70 transition-colors hover:text-[#F6F2EA]"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#C9A96E]" />
            <h3 className="font-display mt-4 text-3xl text-[#F6F2EA]">
              Enquiry Logged
            </h3>
            <p className="mt-2 text-sm text-[#D8D2C7]">
              Your enquiry for <span className="text-[#F6F2EA]">{selectedEdition}</span> has been recorded. Our concierge team will follow up shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="mt-6 bg-[#C9A96E] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#17171A] uppercase"
            >
              Return to Showcase
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#C9A96E] uppercase">
                Private Concierge
              </span>
              <h3 className="font-display mt-1 text-3xl font-normal text-[#F6F2EA]">
                Reserve Your Timepiece
              </h3>
            </div>

            {errorMsg && (
              <div className="border border-[#C9A96E]/40 bg-[#242429] px-3 py-2 text-xs text-[#F6F2EA]">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-[11px] tracking-[0.14em] text-[#D8D2C7] uppercase">
                Select Edition
              </label>
              <select
                value={selectedEdition}
                onChange={(e) => setSelectedEdition(e.target.value)}
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F6F2EA] outline-none focus:border-[#C9A96E]"
              >
                {WATCH_COLLECTION.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.14em] text-[#D8D2C7] uppercase">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Client Name"
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-white/25 outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] tracking-[0.14em] text-[#D8D2C7] uppercase">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="client@domain.in"
                  className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-white/25 outline-none focus:border-[#C9A96E]"
                />
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.14em] text-[#D8D2C7] uppercase">
                  Mobile (+91)
                </label>
                <input
                  type="tel"
                  value={customerMobile}
                  onChange={(e) => setCustomerMobile(e.target.value)}
                  placeholder="9876543210"
                  className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F6F2EA] placeholder:text-white/25 outline-none focus:border-[#C9A96E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.14em] text-[#D8D2C7] uppercase">
                Note
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Sizing, delivery, or private viewing request"
                className="mt-1 w-full border border-white/15 bg-[#0A0A0B] px-3.5 py-2 text-sm text-[#F6F2EA] placeholder:text-white/25 outline-none focus:border-[#C9A96E]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full bg-[#C9A96E] py-3.5 text-xs font-medium tracking-[0.16em] text-[#17171A] uppercase transition-colors hover:bg-[#d8bb82] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Concierge Enquiry'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
