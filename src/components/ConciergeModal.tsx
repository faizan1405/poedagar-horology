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
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="POEDAGAR Private Concierge & Acquisition"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md border border-[#C9A96E]/35 bg-[#141417] p-6 sm:p-8">
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            onClose();
          }}
          aria-label="Close concierge modal"
          className="absolute top-4 right-4 p-2 text-[#9A958C] transition-colors hover:text-[#F5F2EB]"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#C9A96E]" />
            <h3 className="font-display mt-4 text-3xl text-[#F5F2EB]">
              Inquiry Logged
            </h3>
            <p className="mt-2 text-sm text-[#9A958C]">
              Your inquiry for <span className="text-[#F5F2EB]">{selectedEdition}</span> has been recorded. Our concierge team will follow up with availability details.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="mt-6 bg-[#C9A96E] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#0A0A0B] uppercase"
            >
              Return to Showcase
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#C9A96E] uppercase">
                Private Concierge
              </span>
              <h3 className="font-display mt-1 text-3xl font-normal text-[#F5F2EB]">
                Reserve Your Timepiece
              </h3>
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.14em] text-[#9A958C] uppercase">
                Select Edition
              </label>
              <select
                value={selectedEdition}
                onChange={(e) => setSelectedEdition(e.target.value)}
                className="mt-1.5 w-full border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F2EB] outline-none focus:border-[#C9A96E]"
              >
                {WATCH_COLLECTION.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.14em] text-[#9A958C] uppercase">
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Client Name"
                className="mt-1.5 w-full border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-white/25 outline-none focus:border-[#C9A96E]"
              />
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.14em] text-[#9A958C] uppercase">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="client@domain.com"
                className="mt-1.5 w-full border border-white/15 bg-[#0A0A0B] px-3.5 py-2.5 text-sm text-[#F5F2EB] placeholder:text-white/25 outline-none focus:border-[#C9A96E]"
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full bg-[#C9A96E] py-3.5 text-xs font-medium tracking-[0.16em] text-[#0A0A0B] uppercase transition-colors hover:bg-[#d8bb82]"
            >
              Submit Acquisition Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
