import { ArrowLeft } from 'lucide-react';

export type LegalDocType = 'privacy' | 'terms' | 'shipping' | 'refund' | 'cancellation';

interface LegalPageProps {
  doc: LegalDocType;
  onBackHome: () => void;
}

const LEGAL_CONTENT: Record<
  LegalDocType,
  { title: string; subtitle: string; sections: Array<{ heading: string; body: string }> }
> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How we collect, use, and protect your personal information.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'We collect your name, email address, mobile number, shipping and billing addresses, and order details solely to process your orders, provide customer support, and send order updates.',
      },
      {
        heading: '2. Payment Security',
        body: 'All online payments are processed securely through PCI-DSS compliant payment gateways (such as Razorpay). We do not store your credit/debit card numbers, UPI PINs, or net-banking credentials on our servers.',
      },
      {
        heading: '3. Data Sharing & Protection',
        body: 'We never sell or rent your personal data. Information is shared only with trusted logistics/courier partners and payment processors strictly as required to fulfill your order.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Terms governing the use of our website and purchases.',
    sections: [
      {
        heading: '1. General',
        body: 'By accessing this website and placing an order, you agree to be bound by these Terms & Conditions and all applicable laws of India.',
      },
      {
        heading: '2. Pricing & Availability',
        body: 'All prices are listed in Indian Rupees (INR / ₹). Product availability and pricing are subject to change without prior notice until an order is confirmed.',
      },
      {
        heading: '3. Intellectual Property',
        body: 'All product photography, editorial copy, and brand assets displayed on this storefront remain the property of their respective owners and may not be reproduced without permission.',
      },
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    subtitle: 'Dispatch timelines, delivery coverage, and tracking.',
    sections: [
      {
        heading: '1. Processing & Dispatch',
        body: 'Confirmed orders are typically processed and dispatched within 1–2 business days. Estimated delivery across India is 3–7 business days depending on your PIN code.',
      },
      {
        heading: '2. Shipping Charges',
        body: 'Applicable shipping charges (or free-shipping thresholds) are calculated and displayed transparently at checkout before you confirm your order.',
      },
      {
        heading: '3. Order Tracking',
        body: 'Once dispatched, your courier name and tracking number are available on the Track Order page using your Order ID and email or mobile number.',
      },
    ],
  },
  refund: {
    title: 'Refund & Return Policy',
    subtitle: 'Eligibility, inspection, and refund timelines.',
    sections: [
      {
        heading: '1. Return Eligibility',
        body: 'Unused watches in original condition with all tags, protective films, and packaging intact are eligible for return within 7 days of delivery in case of manufacturing defects or transit damage.',
      },
      {
        heading: '2. How to Request a Return',
        body: 'Visit the Track Order page, enter your Order ID and contact details, and submit a return request with your reason.',
      },
      {
        heading: '3. Refund Processing',
        body: 'Once the returned item is received and inspected, approved refunds are initiated within 5–7 business days to your original payment method.',
      },
    ],
  },
  cancellation: {
    title: 'Cancellation Policy',
    subtitle: 'Order cancellation rules before and after dispatch.',
    sections: [
      {
        heading: '1. Before Dispatch',
        body: 'Orders may be cancelled before they are marked as shipped. Any prepaid amount for a cancelled order is refunded to the original payment method within 5–7 business days.',
      },
      {
        heading: '2. After Dispatch',
        body: 'Once an order has been shipped, it cannot be cancelled directly; you may request a return after delivery subject to our Refund & Return Policy.',
      },
    ],
  },
};

export function LegalPage({ doc, onBackHome }: LegalPageProps) {
  const content = LEGAL_CONTENT[doc];
  return (
    <section className="min-h-screen bg-[#F6F2EA] pt-28 pb-20 text-[#17171A]">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="font-mono-tech inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#5A554C] uppercase hover:text-[#17171A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </button>

        <div className="mt-6 border-b border-[#17171A]/12 pb-6">
          <div className="font-mono-tech text-xs tracking-[0.2em] text-[#8B6524] uppercase">
            Store Policies
          </div>
          <h1 className="font-display mt-2 text-4xl font-normal sm:text-5xl">{content.title}</h1>
          <p className="mt-2 text-sm text-[#5A554C]">{content.subtitle}</p>
        </div>

        <div className="mt-8 space-y-6">
          {content.sections.map((s) => (
            <div key={s.heading} className="border border-[#17171A]/10 bg-white p-6">
              <h2 className="font-display text-xl text-[#17171A]">{s.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5A554C]">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
