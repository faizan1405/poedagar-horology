import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { formatInr } from '../lib/currency';

export interface AdminCustomer {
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

interface AdminCustomersTabProps {
  customers: AdminCustomer[];
}

export function AdminCustomersTab({ customers }: AdminCustomersTabProps) {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'repeat' | 'single'>('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (filterType === 'repeat' && c.totalOrders < 2) return false;
      if (filterType === 'single' && c.totalOrders !== 1) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.mobile.toLowerCase().includes(q) ||
        c.indianState.toLowerCase().includes(q)
      );
    });
  }, [customers, query, filterType]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Customer Directory</h2>
          <p className="mt-1 text-xs text-[#D8D2C7]/70">
            Search customers, inspect shipping/billing addresses, and review order history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#D8D2C7]/50" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, phone..."
              className="border border-white/15 bg-[#1C1C21] py-2 pr-3 pl-9 text-xs text-[#F6F2EA] outline-none focus:border-[#C9A96E]"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'repeat' | 'single')}
            className="border border-white/15 bg-[#1C1C21] px-3 py-2 text-xs text-[#F6F2EA] outline-none focus:border-[#C9A96E]"
          >
            <option value="all">All Customers ({customers.length})</option>
            <option value="repeat">Repeat Buyers (2+)</option>
            <option value="single">Single Order</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-white/10 bg-[#1C1C21] p-10 text-center text-sm text-[#D8D2C7]/70">
          {customers.length === 0
            ? 'No customer records yet. Customers appear here once orders are placed.'
            : 'No customers match your search or filter.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const isExpanded = expandedId === c.id;
            return (
              <div key={c.id} className="border border-white/10 bg-[#1C1C21] p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-display text-lg text-[#F6F2EA]">{c.name}</div>
                    <div className="mt-0.5 text-xs text-[#D8D2C7]/75">
                      {c.email} · {c.mobile}
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="font-mono-tech text-xs text-[#D8D2C7]/60 uppercase">Orders</div>
                      <div className="font-mono-tech text-sm font-medium text-[#F6F2EA]">
                        {c.totalOrders}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-tech text-xs text-[#D8D2C7]/60 uppercase">Lifetime Value</div>
                      <div className="font-mono-tech text-sm font-medium text-[#C9A96E]">
                        {formatInr(c.completedPurchasePaise)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : c.id)}
                      className="inline-flex items-center gap-1 border border-white/15 px-3 py-1.5 text-xs text-[#D8D2C7] hover:border-[#C9A96E]"
                    >
                      {isExpanded ? 'Hide' : 'Details'}
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-white/10 pt-4 text-xs sm:grid-cols-2">
                    <div>
                      <div className="font-mono-tech text-[#C9A96E] uppercase">Shipping Address</div>
                      <p className="mt-1 text-[#D8D2C7]">
                        {c.shippingAddress} · {c.indianState} {c.indianPin}
                      </p>
                      <div className="font-mono-tech mt-3 text-[#C9A96E] uppercase">Billing Address</div>
                      <p className="mt-1 text-[#D8D2C7]">{c.billingAddress}</p>
                    </div>
                    <div>
                      <div className="font-mono-tech text-[#C9A96E] uppercase">Order History</div>
                      {c.orders.length === 0 ? (
                        <p className="mt-1 text-[#D8D2C7]/60">No orders recorded.</p>
                      ) : (
                        <ul className="mt-1 space-y-1.5">
                          {c.orders.map((o) => (
                            <li
                              key={o.orderCode}
                              className="flex items-center justify-between border border-white/10 bg-[#0A0A0B] px-3 py-1.5"
                            >
                              <span className="font-mono-tech text-[#F6F2EA]">{o.orderCode}</span>
                              <span className="text-[#D8D2C7]/75 uppercase">{o.status}</span>
                              <span className="font-mono-tech text-[#C9A96E]">
                                {formatInr(o.totalPaise)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
