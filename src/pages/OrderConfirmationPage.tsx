import React from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatQar } from '../lib/api';
import type { Order, OrderSnapshotItem } from '../types';

export const OrderConfirmationPage: React.FC = () => {
  const { lang, t, settings } = useApp();
  const location = useLocation();
  const state = location.state as { order?: Order } | null;

  const order = state?.order;

  if (!order) {
    return (
      <div className="bg-[#F4F3EE] min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-[#E9EAE4] border border-[#111310]/15 p-10 text-center">
          <h1 className="font-display text-2xl font-extrabold uppercase text-[#111310]">
            {t.order.trackTitle}
          </h1>
          <p className="text-sm text-[#858B82] mt-2">{t.order.trackSubtitle}</p>
          <Link
            to="/track-order"
            className="mt-6 inline-block px-6 py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
          >
            {t.order.trackButton}
          </Link>
        </div>
      </div>
    );
  }

  const items = JSON.parse(order.items_snapshot_json || '[]') as OrderSnapshotItem[];
  const awaitingGateway = order.payment_status === 'awaiting_gateway';
  const waLink = settings?.whatsappLink || 'https://wa.me/97455491690';
  const waMsg = `Hello ATHLOTEX, inquiring regarding Order ${order.order_number} (${formatQar(
    order.total_qar,
    'en'
  )}).`;

  return (
    <div className="bg-[#F4F3EE] min-h-[80vh] text-[#111310]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-[#111310]/15 p-8 sm:p-10 space-y-8">
          <div className="flex items-start gap-4 border-b border-[#111310]/15 pb-6">
            <span className="w-10 h-10 bg-[#C7F36B] text-[#111310] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </span>
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#858B82]">
                {t.order.orderNumber}: {order.order_number}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-[#111310] mt-1">
                {t.order.confirmedTitle}
              </h1>
              <p className="text-sm text-[#111310]/75 mt-2">
                {t.order.orderStatus}: <strong>{order.order_status}</strong> ·{' '}
                {t.order.paymentStatus}: <strong>{order.payment_status}</strong>
              </p>
            </div>
          </div>

          {awaitingGateway && (
            <div className="p-5 bg-[#E9EAE4] border border-[#111310]/20 text-sm text-[#111310] space-y-1.5">
              <p className="font-display font-bold uppercase text-xs tracking-wider">
                {t.order.awaitingGatewayTitle}
              </p>
              <p className="text-[#111310]/80">{t.order.awaitingGatewayDesc}</p>
            </div>
          )}

          <div className="space-y-3">
            <h2 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
              {t.checkout.reviewOrder}
            </h2>
            <div className="divide-y divide-[#111310]/10 border border-[#111310]/15">
              {items.map((item, idx) => (
                <div key={idx} className="p-4 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#111310]">
                      {lang === 'ar' ? item.nameAr : item.nameEn}
                    </p>
                    <p className="text-xs font-mono text-[#858B82]">
                      Qty {item.quantity}{' '}
                      {[item.selectedSize, item.selectedColor, item.selectedFlavor]
                        .filter(Boolean)
                        .map((v) => `· ${v}`)
                        .join(' ')}
                    </p>
                  </div>
                  <span className="font-bold tabular-nums">
                    {formatQar(item.priceQar * item.quantity, lang)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-t border-[#111310]/15 pt-6">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#858B82] mb-2">
                {t.checkout.shippingDetails}
              </h3>
              <p className="font-semibold text-[#111310]">{order.customer_name}</p>
              <p className="text-[#111310]/75">
                {order.street_address}, Bldg {order.building_number}
                {order.apartment_number ? `, Apt ${order.apartment_number}` : ''}
              </p>
              <p className="text-[#111310]/75">
                {order.area}, {order.city}, {order.country}
              </p>
              <p className="text-[#858B82] mt-1 font-mono" dir="ltr">
                {order.phone}
              </p>
            </div>

            <div className="space-y-1.5 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#858B82]">{t.cart.subtotal}</span>
                <span>{formatQar(order.subtotal_qar, lang)}</span>
              </div>
              {order.discount_qar > 0 && (
                <div className="flex justify-between text-[#111310] font-semibold">
                  <span>{t.cart.discount}</span>
                  <span>-{formatQar(order.discount_qar, lang)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#858B82]">{t.cart.shipping}</span>
                <span>{formatQar(order.shipping_qar, lang)}</span>
              </div>
              <div className="flex justify-between font-display font-extrabold text-base pt-2 border-t border-[#111310]/15">
                <span>{t.cart.total}</span>
                <span>{formatQar(order.total_qar, lang)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-[#111310]/15">
            <a
              href={`${waLink}?text=${encodeURIComponent(waMsg)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Order Support</span>
            </a>
            <Link
              to="/track-order"
              className="px-6 py-3.5 bg-[#E9EAE4] border border-[#111310]/20 text-xs font-display font-bold uppercase tracking-wider text-[#111310] hover:border-[#111310]"
            >
              {t.nav.trackOrder}
            </Link>
            <Link
              to="/shop"
              className="px-6 py-3.5 border border-[#111310]/25 text-xs font-display font-bold uppercase tracking-wider text-[#111310] hover:bg-[#E9EAE4]"
            >
              {t.cart.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
