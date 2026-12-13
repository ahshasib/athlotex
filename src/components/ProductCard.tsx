import React, { useState } from 'react';
import { Eye, Heart, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatQar } from '../lib/api';
import type { Product } from '../types';
import { ProductMediaVisual } from './ProductMediaVisual';

interface ProductCardProps {
  product: Product;
  darkSurface?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, darkSurface = false }) => {
  const { lang, t, addToCart, wishlistIds, toggleWishlist, openQuickView } = useApp();
  const [hovered, setHovered] = useState(false);

  const isWished = wishlistIds.includes(product.id);
  const name = lang === 'ar' ? product.nameAr : product.nameEn;
  const hasSecondaryImage = product.images && product.images.length > 1;
  const activeImgIdx = hovered && hasSecondaryImage ? 1 : 0;

  const categoryLabel =
    product.type === 'supplements'
      ? product.categorySlug.replace(/-/g, ' ')
      : product.categorySlug.replace(/-/g, ' ');

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(product, {
      quantity: 1,
      size: product.sizes[0] || '',
      color: product.colors[0]?.nameEn || '',
      flavor: product.flavors[0]?.nameEn || '',
      sourceRect: rect,
      openDrawer: false,
    });
  };

  return (
    <article
      className={`group flex flex-col ${
        darkSurface ? 'text-[#F4F3EE]' : 'text-[#111310]'
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Visual Frame — Soft Surface or Deep Carbon Backdrop */}
      <div
        className={`relative aspect-[4/5] w-full overflow-hidden border transition-colors ${
          darkSurface
            ? 'bg-[#1A1D19] border-white/10 group-hover:border-[#C7F36B]/50'
            : 'bg-[#E9EAE4] border-[#111310]/10 group-hover:border-[#111310]'
        }`}
      >
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <ProductMediaVisual
            product={product}
            imageIndex={activeImgIdx}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* Single Clean Status Tag + Wishlist Action */}
        <div className="absolute top-3 start-3 end-3 flex items-start justify-between pointer-events-none">
          <div>
            {product.stock <= 0 ? (
              <span className="inline-block px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#111310] text-[#858B82]">
                {t.catalog.outOfStock}
              </span>
            ) : product.isNewArrival ? (
              <span className="inline-block px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#C7F36B] text-[#111310]">
                {t.catalog.newTag}
              </span>
            ) : product.isBestSeller ? (
              <span className="inline-block px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[#111310] text-[#F4F3EE]">
                {t.catalog.bestSellerTag}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={isWished ? t.product.inWishlist : t.product.addToWishlist}
            className={`pointer-events-auto w-8 h-8 flex items-center justify-center transition-colors border ${
              isWished
                ? 'bg-[#C7F36B] text-[#111310] border-[#111310]'
                : 'bg-[#F4F3EE]/95 text-[#111310] border-[#111310]/15 hover:bg-[#C7F36B]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWished ? 'fill-[#111310]' : ''}`} />
          </button>
        </div>

        {/* Hover Quick Actions */}
        <div className="hidden lg:grid grid-cols-5 gap-1.5 absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={handleQuickAdd}
            className="col-span-4 py-2.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-[11px] font-display font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.catalog.quickAdd}</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openQuickView(product);
            }}
            aria-label={t.catalog.quickView}
            className="col-span-1 py-2.5 bg-[#F4F3EE] text-[#111310] border border-[#111310]/20 hover:bg-[#C7F36B] flex items-center justify-center transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Product Typography Block */}
      <div className="pt-3.5 flex flex-col gap-1.5 flex-1">
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-[#858B82]">
          <span className="truncate">
            {categoryLabel} · {product.brand}
          </span>
          {typeof product.rating === 'number' && product.rating > 0 && (
            <span className="inline-flex items-center gap-1 text-[#111310] dark:text-inherit shrink-0 tabular-nums font-semibold">
              <Star className="w-3 h-3 fill-[#C7F36B] text-[#111310]" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className={`text-sm font-display font-bold leading-snug line-clamp-2 transition-colors ${
            darkSurface ? 'text-[#F4F3EE] hover:text-[#C7F36B]' : 'text-[#111310] hover:underline'
          }`}
        >
          {name}
        </Link>

        {/* Activewear Size Preview or Supplement Weight / Flavors */}
        {product.type === 'apparel' && product.sizes.length > 0 ? (
          <div className="flex flex-wrap gap-1 pt-0.5 text-[10px] font-mono text-[#858B82]">
            {product.sizes.slice(0, 6).map((sz) => (
              <span
                key={sz}
                className="px-1.5 py-0.5 border border-[#858B82]/30"
              >
                {sz}
              </span>
            ))}
          </div>
        ) : product.flavors.length > 0 ? (
          <p className="text-[11px] text-[#858B82] line-clamp-1">
            {product.flavors.map((f) => (lang === 'ar' ? f.nameAr : f.nameEn)).join(' · ')}
          </p>
        ) : null}

        <div className="mt-auto pt-1 flex items-center justify-between gap-2 tabular-nums">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-display font-extrabold">
              {formatQar(product.priceQar, lang)}
            </span>
            {product.originalPriceQar && product.originalPriceQar > product.priceQar && (
              <span className="text-xs text-[#858B82] line-through">
                {formatQar(product.originalPriceQar, lang)}
              </span>
            )}
          </div>

          {/* Mobile Quick Add */}
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={handleQuickAdd}
            className="lg:hidden px-3 py-1.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-[10px] font-display font-bold uppercase tracking-wider disabled:opacity-40"
          >
            + {t.catalog.quickAdd}
          </button>
        </div>
      </div>
    </article>
  );
};
