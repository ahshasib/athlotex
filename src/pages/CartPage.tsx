import React, { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest, formatQar } from '../lib/api';
import { ProductMediaVisual } from '../components/ProductMediaVisual';

export const CartPage: React.FC = () => {
  const {
    lang,
    t,
    cart,
    cartSubtotalQar,
    settings,
    updateCartQuantity,
    updateCartVariant,
    removeFromCart,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountQar: number } | null>(
    null
  );
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const threshold = settings?.freeShippingThresholdQar ?? 350;
  const baseShipping = settings?.shippingFeeQar ?? 25;
  const discountQar = appliedCoupon ? appliedCoupon.discountQar : 0;
  const remainingForFree = Math.max(0, threshold - Math.max(0, cartSubtotalQar - discountQar));
  const freeProgressPct = Math.min(100, Math.round((cartSubtotalQar / threshold) * 100));
  const shippingQar =
    cart.length === 0 ? 0 : cartSubtotalQar - discountQar >= threshold ? 0 : baseShipping;
  const totalQar = Math.max(0, cartSubtotalQar - discountQar + shippingQar);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await apiRequest<{
        code: string;
        discountQar: number;
      }>('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput.trim(), subtotalQar: cartSubtotalQar }),
      });
      setAppliedCoupon({ code: res.code, discountQar: res.discountQar });
      showToast(`${res.code} (-${formatQar(res.discountQar, lang)})`);
    } catch (err) {
      setAppliedCoupon(null);
      showToast(err instanceof Error ? err.message : 'Invalid coupon', 'error');
    } finally {
      setValidatingCoupon(false);
    }
  };

  return (
    <div className="bg-[#F4F3EE] min-h-[75vh] text-[#111310]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 pb-5 border-b border-[#111310]/15">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#858B82]">
              ATHLOTEX · DOHA BAG
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[#111310] mt-1">
              {t.cart.title}
            </h1>
          </div>
          {cart.length > 0 && (
            <div className="w-full sm:w-80 space-y-1.5">
              <p className="text-xs font-medium text-[#111310]">
                {remainingForFree === 0
                  ? t.cart.freeShippingUnlocked
                  : t.cart.freeShippingProgress.replace(
                      '{amount}',
                      formatQar(remainingForFree, lang)
                    )}
              </p>
              <div className="w-full h-2 bg-[#E9EAE4] overflow-hidden">
                <div
                  className="h-full bg-[#C7F36B] transition-all duration-300"
                  style={{ width: `${freeProgressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="bg-[#E9EAE4] border border-[#111310]/15 p-14 text-center">
            <p className="font-display text-lg font-extrabold uppercase text-[#111310]">
              {t.cart.emptyTitle}
            </p>
            <p className="text-sm text-[#858B82] mt-2">{t.cart.emptySubtitle}</p>
            <Link
              to="/shop"
              className="mt-6 inline-block px-8 py-4 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
            >
              {t.cart.continueShopping}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 bg-white border border-[#111310]/15 divide-y divide-[#111310]/10">
              {cart.map((item) => (
                <div key={item.key} className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
                  <Link
                    to={`/product/${item.slug}`}
                    className="w-24 h-28 bg-[#E9EAE4] border border-[#111310]/10 shrink-0 overflow-hidden"
                  >
                    <ProductMediaVisual
                      product={{
                        type: item.type,
                        categorySlug: item.type === 'apparel' ? 't-shirts' : 'whey-protein',
                        nameEn: item.nameEn,
                        nameAr: item.nameAr,
                        sku: item.sku,
                        images: item.imageUrl ? [item.imageUrl] : [],
                        colors: item.availableColors,
                        weightLabel: '',
                      }}
                      showPendingNotice={false}
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          to={`/product/${item.slug}`}
                          className="text-base font-display font-bold text-[#111310] hover:underline"
                        >
                          {lang === 'ar' ? item.nameAr : item.nameEn}
                        </Link>
                        <p className="text-xs font-mono text-[#858B82] mt-0.5">{item.sku}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="text-xs text-[#858B82] hover:text-[#111310] inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>{t.cart.remove}</span>
                      </button>
                    </div>

                    {/* Variant Switchers */}
                    <div className="flex flex-wrap items-center gap-3">
                      {item.availableSizes.length > 0 && (
                        <select
                          value={item.selectedSize}
                          onChange={(e) => updateCartVariant(item.key, { size: e.target.value })}
                          className="px-2.5 py-1.5 text-xs border border-[#111310]/20 bg-[#F4F3EE]"
                        >
                          {item.availableSizes.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      )}
                      {item.availableColors.length > 0 && (
                        <select
                          value={item.selectedColor}
                          onChange={(e) => updateCartVariant(item.key, { color: e.target.value })}
                          className="px-2.5 py-1.5 text-xs border border-[#111310]/20 bg-[#F4F3EE]"
                        >
                          {item.availableColors.map((c) => (
                            <option key={c.nameEn} value={c.nameEn}>
                              {lang === 'ar' ? c.nameAr : c.nameEn}
                            </option>
                          ))}
                        </select>
                      )}
                      {item.availableFlavors.length > 0 && (
                        <select
                          value={item.selectedFlavor}
                          onChange={(e) => updateCartVariant(item.key, { flavor: e.target.value })}
                          className="px-2.5 py-1.5 text-xs border border-[#111310]/20 bg-[#F4F3EE]"
                        >
                          {item.availableFlavors.map((f) => (
                            <option key={f.nameEn} value={f.nameEn}>
                              {lang === 'ar' ? f.nameAr : f.nameEn}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-[#111310]/25 bg-[#F4F3EE]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#E9EAE4]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#E9EAE4]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-base font-display font-extrabold text-[#111310] tabular-nums">
                        {formatQar(item.priceQar * item.quantity, lang)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4 bg-white border border-[#111310]/15 p-6 space-y-5">
              <h2 className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#111310] border-b border-[#111310]/15 pb-3">
                {t.checkout.reviewOrder}
              </h2>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder={t.cart.couponPlaceholder}
                  className="flex-1 px-3 py-2.5 text-xs border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none uppercase font-mono"
                />
                <button
                  type="submit"
                  disabled={validatingCoupon}
                  className="px-4 py-2.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-wider transition-colors"
                >
                  {t.cart.applyCoupon}
                </button>
              </form>

              <div className="space-y-2.5 text-sm border-t border-[#111310]/15 pt-4 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#858B82]">{t.cart.subtotal}</span>
                  <span className="font-semibold">{formatQar(cartSubtotalQar, lang)}</span>
                </div>
                {discountQar > 0 && (
                  <div className="flex justify-between text-[#111310] font-semibold">
                    <span>
                      {t.cart.discount} ({appliedCoupon?.code})
                    </span>
                    <span>-{formatQar(discountQar, lang)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#858B82]">{t.cart.shipping}</span>
                  <span>
                    {shippingQar === 0 ? t.cart.freeShipping : formatQar(shippingQar, lang)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#111310]/15 text-base font-display font-extrabold text-[#111310]">
                  <span>{t.cart.total}</span>
                  <span>{formatQar(totalQar, lang)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate('/checkout', { state: { couponCode: appliedCoupon?.code || '' } })
                }
                className="w-full py-4 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] text-xs font-display font-bold uppercase tracking-widest transition-colors"
              >
                {t.cart.checkout}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
