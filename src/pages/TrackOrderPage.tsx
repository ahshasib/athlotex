import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { apiRequest, formatQar } from '../lib/api';
import type { Order, OrderSnapshotItem } from '../types';

export const TrackOrderPage: React.FC = () => {
  const { lang, t } = useApp();
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const steps = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ order: Order }>(
        `/api/orders/track?orderNumber=${encodeURIComponent(
          orderNumber.trim()
        )}&email=${encodeURIComponent(email.trim())}`
      );
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoSample = () => {
    setOrderNumber('ATX-2026-841209');
    setEmail('faisal@example.qa');
    setError('');
  };

  return (
    <div className="bg-[#F4F3EE] min-h-[75vh] text-[#111310]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-[#111310]/15 p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#858B82]">
                ATHLOTEX · DOHA LOGISTICS
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#111310] mt-1">
                {t.order.trackTitle}
              </h1>
              <p className="text-sm text-[#858B82] mt-1">{t.order.trackSubtitle}</p>
            </div>

            <button
              type="button"
              onClick={fillDemoSample}
              className="px-3 py-1.5 bg-[#E9EAE4] border border-[#111310]/20 text-[11px] font-mono font-bold uppercase tracking-wider hover:bg-[#C7F36B] transition-colors"
            >
              {lang === 'ar' ? 'تعبئة طلب تجريبي' : 'Load Sample Order'}
            </button>
          </div>

          <form onSubmit={handleTrack} className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="ATX-2026-841209"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] font-mono uppercase focus:outline-none focus:border-[#111310]"
            />
            <input
              type="email"
              required
              placeholder={t.checkout.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:outline-none focus:border-[#111310]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
            >
              {t.order.trackButton}
            </button>
          </form>

          {error && <p className="mt-4 text-sm text-[#111310] font-semibold">{error}</p>}

          {order && (
            <div className="mt-8 pt-8 border-t border-[#111310]/15 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-[#858B82]">{order.order_number}</p>
                  <p className="font-display text-lg font-extrabold uppercase text-[#111310]">
                    {order.order_status}
                  </p>
                </div>
                <div className="text-end tabular-nums">
                  <p className="text-xs font-mono text-[#858B82]">
                    {order.payment_method.toUpperCase()}
                  </p>
                  <p className="text-lg font-display font-extrabold text-[#111310]">
                    {formatQar(order.total_qar, lang)}
                  </p>
                </div>
              </div>

              {order.order_status !== 'Cancelled' && order.order_status !== 'Refunded' && (
                <div className="grid grid-cols-5 gap-2 text-center text-[11px]">
                  {steps.map((s, idx) => {
                    const activeIdx = steps.indexOf(order.order_status);
                    const reached = idx <= activeIdx;
                    return (
                      <div key={s} className="space-y-1.5">
                        <div className={`h-2 ${reached ? 'bg-[#C7F36B]' : 'bg-[#E9EAE4]'}`} />
                        <span
                          className={
                            reached
                              ? 'font-mono font-bold text-[#111310]'
                              : 'font-mono text-[#858B82]'
                          }
                        >
                          {s}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="divide-y divide-[#111310]/10 border border-[#111310]/15">
                {(JSON.parse(order.items_snapshot_json || '[]') as OrderSnapshotItem[]).map(
                  (item, idx) => (
                    <div key={idx} className="p-3.5 flex justify-between text-sm">
                      <span>
                        {lang === 'ar' ? item.nameAr : item.nameEn} × {item.quantity}
                      </span>
                      <span className="font-bold tabular-nums">
                        {formatQar(item.priceQar * item.quantity, lang)}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
