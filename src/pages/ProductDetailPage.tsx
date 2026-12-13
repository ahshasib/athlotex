import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Star,
  X,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest, formatQar } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { ProductMediaVisual } from '../components/ProductMediaVisual';
import type { Product, Review } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    lang,
    t,
    settings,
    addToCart,
    wishlistIds,
    toggleWishlist,
    recentlyViewed,
    recordRecentlyViewed,
    showToast,
  } = useApp();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [addedBtn, setAddedBtn] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) return;
      setLoading(true);
      try {
        const res = await apiRequest<{
          product: Product;
          reviews: Review[];
          relatedProducts?: Product[];
          related?: Product[];
        }>(`/api/products/${slug}`);
        if (!active) return;
        setProduct(res.product);
        setReviews(res.reviews || []);
        setRelated(res.relatedProducts || res.related || []);
        setSelectedSize(res.product.sizes[0] || '');
        setSelectedColor(res.product.colors[0]?.nameEn || '');
        setSelectedFlavor(res.product.flavors[0]?.nameEn || '');
        setQuantity(1);
        setActiveMediaIndex(0);
        setShowVideo(false);
        recordRecentlyViewed(res.product);
      } catch {
        if (active) setProduct(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [slug, recordRecentlyViewed]);

  if (loading) {
    return (
      <div className="bg-[#F4F3EE] min-h-[80vh]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 aspect-[4/5] bg-[#E9EAE4] animate-pulse" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 bg-[#E9EAE4] w-3/4 animate-pulse" />
            <div className="h-6 bg-[#E9EAE4] w-1/3 animate-pulse" />
            <div className="h-28 bg-[#E9EAE4] w-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-[#F4F3EE] min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#E9EAE4] border border-[#111310]/15 p-10 text-center">
          <h1 className="font-display text-2xl font-extrabold uppercase text-[#111310]">
            {lang === 'ar' ? 'المنتج غير موجود' : 'Product Not Found'}
          </h1>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-6 px-7 py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
          >
            {t.cart.continueShopping}
          </button>
        </div>
      </div>
    );
  }

  const isWished = wishlistIds.includes(product.id);
  const title = lang === 'ar' ? product.nameAr : product.nameEn;
  const description = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
  const totalImages = Math.max(1, product.images.length);
  const hasRealPhotos = product.images.length > 0;
  const computedAvgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : product.rating || 0;

  const whatsappBase = settings?.whatsappLink || 'https://wa.me/97455491690';
  const whatsappMessage =
    lang === 'ar'
      ? `مرحباً أثلوتيكس، أود الاستفسار عن المنتج: ${title} (${product.sku}) - ${window.location.href}`
      : `Hello ATHLOTEX, I would like to inquire about: ${title} (${product.sku}) - ${window.location.href}`;

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (product.stock <= 0) return;
    addToCart(product, {
      quantity,
      size: selectedSize,
      color: selectedColor,
      flavor: selectedFlavor,
      sourceRect: e.currentTarget.getBoundingClientRect(),
      openDrawer: false,
    });
    setAddedBtn(true);
    setTimeout(() => setAddedBtn(false), 1200);
  };

  const handleBuyNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (product.stock <= 0) return;
    addToCart(product, {
      quantity,
      size: selectedSize,
      color: selectedColor,
      flavor: selectedFlavor,
      sourceRect: e.currentTarget.getBoundingClientRect(),
      openDrawer: false,
    });
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await apiRequest<{ review: Review }>(
        `/api/products/${product.slug}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({
            authorName: reviewAuthor.trim(),
            rating: reviewRating,
            title: reviewTitle.trim(),
            comment: reviewComment.trim(),
          }),
        }
      );
      setReviews((prev) => [res.review, ...prev]);
      setReviewAuthor('');
      setReviewTitle('');
      setReviewComment('');
      showToast(lang === 'ar' ? 'تمت إضافة تقييمك بنجاح.' : 'Thank you. Your review is live.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to post review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const otherRecent = recentlyViewed.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="bg-[#F4F3EE] text-[#111310] pb-24 lg:pb-14">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        {/* Main Contiguous Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sticky Gallery Left */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div
              className="relative aspect-[4/5] bg-[#E9EAE4] border border-[#111310]/15 overflow-hidden cursor-zoom-in"
              onMouseMove={(e) => {
                if (!hasRealPhotos || showVideo) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                setZoomOrigin({ x, y, active: true });
              }}
              onMouseLeave={() => setZoomOrigin({ x: 50, y: 50, active: false })}
              onClick={() => {
                if (!showVideo && hasRealPhotos) setLightboxOpen(true);
              }}
              onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchStartX === null) return;
                const diff = e.changedTouches[0].clientX - touchStartX;
                if (Math.abs(diff) > 40 && totalImages > 1) {
                  setActiveMediaIndex((prev) =>
                    diff > 0 ? (prev - 1 + totalImages) % totalImages : (prev + 1) % totalImages
                  );
                }
                setTouchStartX(null);
              }}
            >
              {showVideo && product.videoUrl ? (
                <video
                  src={product.videoUrl}
                  controls
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full transition-transform duration-150"
                  style={
                    zoomOrigin.active && hasRealPhotos
                      ? {
                          transform: 'scale(1.75)',
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        }
                      : undefined
                  }
                >
                  <ProductMediaVisual product={product} imageIndex={activeMediaIndex} />
                </div>
              )}

              {hasRealPhotos && !showVideo && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  aria-label="Full-screen zoom"
                  className="absolute bottom-4 end-4 w-10 h-10 bg-[#F4F3EE]/95 border border-[#111310]/20 flex items-center justify-center text-[#111310] hover:bg-[#C7F36B] transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Thumbnail Gallery + Product Video Tab */}
            {(product.images.length > 1 || product.videoUrl) && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => {
                      setShowVideo(false);
                      setActiveMediaIndex(idx);
                    }}
                    className={`w-20 h-24 border overflow-hidden shrink-0 transition-all ${
                      !showVideo && activeMediaIndex === idx
                        ? 'border-[#111310] ring-2 ring-[#C7F36B]'
                        : 'border-[#111310]/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${title} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
                {product.videoUrl && (
                  <button
                    type="button"
                    onClick={() => setShowVideo(true)}
                    className={`w-20 h-24 border bg-[#111310] text-[#F4F3EE] text-[11px] font-mono font-bold uppercase tracking-wider shrink-0 flex flex-col items-center justify-center ${
                      showVideo
                        ? 'border-[#C7F36B] ring-2 ring-[#C7F36B] text-[#C7F36B]'
                        : 'border-[#111310] opacity-85 hover:opacity-100'
                    }`}
                  >
                    <span>VIDEO</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sticky Purchase Module Right */}
          <div className="lg:col-span-5 bg-white border border-[#111310]/15 p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center flex-wrap gap-2 text-[11px] font-mono text-[#858B82] uppercase tracking-[0.14em]">
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{product.collectionName}</span>
                <span aria-hidden="true">·</span>
                <span>{product.sku}</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111310] mt-2 leading-tight uppercase">
                {title}
              </h1>

              {computedAvgRating > 0 && (
                <div className="flex items-center gap-2 mt-2 text-xs tabular-nums">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= Math.round(computedAvgRating)
                            ? 'fill-[#C7F36B] text-[#111310]'
                            : 'text-[#858B82]/40'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono font-bold text-[#111310]">
                    {computedAvgRating.toFixed(1)}
                  </span>
                  <span className="text-[#858B82]">
                    ({reviews.length > 0 ? reviews.length : product.reviewCount || 0}{' '}
                    {t.product.reviews})
                  </span>
                </div>
              )}

              <div className="flex items-baseline gap-3 mt-4 tabular-nums">
                <span className="text-2xl font-display font-extrabold text-[#111310]">
                  {formatQar(product.priceQar, lang)}
                </span>
                {product.originalPriceQar && product.originalPriceQar > product.priceQar && (
                  <span className="text-base text-[#858B82] line-through">
                    {formatQar(product.originalPriceQar, lang)}
                  </span>
                )}
                <span
                  className={`ms-auto px-2 py-0.5 text-[11px] font-mono font-bold uppercase ${
                    product.stock <= 0
                      ? 'bg-[#111310] text-[#858B82]'
                      : product.stock <= 10
                      ? 'bg-[#E9EAE4] text-[#111310] border border-[#111310]/20'
                      : 'bg-[#C7F36B] text-[#111310]'
                  }`}
                >
                  {product.stock <= 0
                    ? t.catalog.outOfStock
                    : product.stock <= 10
                    ? `${t.catalog.lowStock} (${product.stock})`
                    : t.catalog.inStock}
                </span>
              </div>
            </div>

            <p className="text-sm text-[#111310]/80 leading-relaxed border-t border-[#111310]/15 pt-5">
              {description}
            </p>

            {/* Colors */}
            {product.colors.length > 0 && (
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
                    {t.product.selectColor}
                  </span>
                  <span className="text-[#858B82]">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => (
                    <button
                      key={c.nameEn}
                      type="button"
                      onClick={() => setSelectedColor(c.nameEn)}
                      className={`px-3 py-2 border text-xs font-medium flex items-center gap-2 transition-colors ${
                        selectedColor === c.nameEn
                          ? 'border-[#111310] bg-[#E9EAE4] font-bold text-[#111310]'
                          : 'border-[#111310]/20 hover:border-[#111310]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 border border-[#111310]/30"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
                    {t.product.selectSize}
                  </span>
                  {product.type === 'apparel' && (
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="inline-flex items-center gap-1 text-[#858B82] hover:text-[#111310] underline"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      <span>{t.product.sizeGuide}</span>
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`min-w-[3.2rem] px-3.5 py-2.5 border text-xs font-mono font-bold transition-colors ${
                        selectedSize === sz
                          ? 'bg-[#C7F36B] text-[#111310] border-[#111310]'
                          : 'bg-[#F4F3EE] text-[#111310] border-[#111310]/20 hover:border-[#111310]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Flavors (Supplements) */}
            {product.flavors.length > 0 && (
              <div>
                <div className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-2.5">
                  {t.product.selectFlavor}
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.flavors.map((fl) => (
                    <button
                      key={fl.nameEn}
                      type="button"
                      onClick={() => setSelectedFlavor(fl.nameEn)}
                      className={`px-3.5 py-2.5 border text-xs font-semibold transition-colors ${
                        selectedFlavor === fl.nameEn
                          ? 'bg-[#C7F36B] text-[#111310] border-[#111310]'
                          : 'bg-[#F4F3EE] text-[#111310] border-[#111310]/20 hover:border-[#111310]'
                      }`}
                    >
                      {lang === 'ar' ? fl.nameAr : fl.nameEn}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & High-Intent Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#111310]/25 bg-[#F4F3EE] h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-11 h-full flex items-center justify-center text-[#111310] hover:bg-[#E9EAE4]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-mono font-bold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 20, q + 1))}
                    className="w-11 h-full flex items-center justify-center text-[#111310] hover:bg-[#E9EAE4]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleAdd}
                  className={`flex-1 h-12 text-xs font-display font-bold uppercase tracking-widest transition-colors disabled:opacity-40 flex items-center justify-center gap-2 ${
                    addedBtn
                      ? 'bg-[#111310] text-[#C7F36B]'
                      : 'bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B]'
                  }`}
                >
                  {product.stock <= 0 ? (
                    t.catalog.outOfStock
                  ) : addedBtn ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t.product.addedToast}</span>
                    </>
                  ) : (
                    t.product.addToCart
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  className="h-11 bg-[#111310] text-[#F4F3EE] text-xs font-display font-bold uppercase tracking-wider hover:bg-[#C7F36B] hover:text-[#111310] transition-colors disabled:opacity-40"
                >
                  {t.product.buyNow}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`h-11 border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                    isWished
                      ? 'border-[#111310] bg-[#E9EAE4] text-[#111310]'
                      : 'border-[#111310]/25 text-[#111310] hover:border-[#111310]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${isWished ? 'fill-[#C7F36B] text-[#111310]' : ''}`}
                  />
                  <span>{isWished ? t.product.inWishlist : t.product.addToWishlist}</span>
                </button>
              </div>

              <a
                href={`${whatsappBase}?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 border border-[#111310]/20 bg-[#F4F3EE] text-[#111310] text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#111310] hover:text-[#F4F3EE] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.product.whatsappInquiry}</span>
              </a>
            </div>

            {/* Product Specifications */}
            {product.specifications.length > 0 && (
              <div className="pt-5 border-t border-[#111310]/15 space-y-2.5">
                <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
                  {t.product.specifications}
                </h2>
                <dl className="divide-y divide-[#111310]/10 text-xs">
                  {product.specifications.map((spec, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between gap-4">
                      <dt className="text-[#858B82]">
                        {lang === 'ar' ? spec.labelAr : spec.labelEn}
                      </dt>
                      <dd className="font-semibold text-[#111310] text-end">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Supplements Detailed Nutrition & Advisory Section */}
            {product.type === 'supplements' && (
              <div className="pt-5 border-t border-[#111310]/15 space-y-4">
                <div className="grid grid-cols-2 gap-3 bg-[#E9EAE4] border border-[#111310]/15 p-3 text-xs">
                  <div>
                    <span className="text-[#858B82] block">{t.product.servingSize}</span>
                    <span className="font-bold text-[#111310]">{product.servingSize || '-'}</span>
                  </div>
                  <div>
                    <span className="text-[#858B82] block">{t.product.servingsPerContainer}</span>
                    <span className="font-bold text-[#111310] tabular-nums">
                      {product.servingsPerContainer || '-'}
                    </span>
                  </div>
                </div>

                {product.nutritionFacts.length > 0 && (
                  <div>
                    <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-2">
                      {t.product.nutritionFacts}
                    </h3>
                    <div className="border border-[#111310]/20 divide-y divide-[#111310]/15 text-xs">
                      {product.nutritionFacts.map((nf, i) => (
                        <div key={i} className="px-3 py-2 flex items-center justify-between">
                          <span className="text-[#111310]">
                            {lang === 'ar' ? nf.nutrientAr : nf.nutrientEn}
                          </span>
                          <div className="flex items-center gap-4 tabular-nums font-mono">
                            <span className="font-bold text-[#111310]">{nf.amount}</span>
                            <span className="text-[#858B82] w-10 text-end">{nf.dv}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(product.ingredientsEn || product.ingredientsAr) && (
                  <div className="text-xs space-y-1">
                    <h4 className="font-mono font-bold uppercase tracking-[0.12em] text-[#111310]">
                      {t.product.ingredients}
                    </h4>
                    <p className="text-[#111310]/75 leading-relaxed">
                      {lang === 'ar' ? product.ingredientsAr : product.ingredientsEn}
                    </p>
                  </div>
                )}

                {(product.usageInstructionsEn || product.usageInstructionsAr) && (
                  <div className="text-xs space-y-1">
                    <h4 className="font-mono font-bold uppercase tracking-[0.12em] text-[#111310]">
                      {t.product.usage}
                    </h4>
                    <p className="text-[#111310]/75 leading-relaxed">
                      {lang === 'ar' ? product.usageInstructionsAr : product.usageInstructionsEn}
                    </p>
                  </div>
                )}

                {(product.warningsEn || product.warningsAr) && (
                  <div className="text-xs space-y-1 p-3.5 bg-[#E9EAE4] border border-[#111310]/20">
                    <h4 className="font-mono font-bold uppercase tracking-[0.12em] text-[#111310]">
                      {t.product.warnings}
                    </h4>
                    <p className="text-[#111310]/75 leading-relaxed">
                      {lang === 'ar' ? product.warningsAr : product.warningsEn}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews Section */}
        <section className="mt-16 pt-12 border-t border-[#111310]/15 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 bg-white border border-[#111310]/15 p-6 sm:p-8">
            <h2 className="font-display text-lg font-extrabold uppercase text-[#111310]">
              {t.product.writeReview}
            </h2>
            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111310] mb-1">
                  {t.checkout.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111310] mb-1">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'fill-[#C7F36B] text-[#111310]'
                            : 'text-[#858B82]/40'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111310] mb-1">
                  {lang === 'ar' ? 'عنوان التقييم' : 'Review Title'}
                </label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111310] mb-1">
                  {lang === 'ar' ? 'تعليقك' : 'Your Experience'}
                </label>
                <textarea
                  required
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE] focus:border-[#111310] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
              >
                {t.product.submitReview}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-lg font-extrabold uppercase text-[#111310]">
              {t.product.reviews} ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <div className="bg-[#E9EAE4] border border-[#111310]/15 p-8 text-sm text-[#858B82]">
                {lang === 'ar'
                  ? 'لا توجد تقييمات بعد. كن أول من يشارك تجربته.'
                  : 'No reviews yet. Be the first to review this ATHLOTEX release.'}
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="bg-white border border-[#111310]/15 p-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#111310]">{rev.author_name}</span>
                      {rev.verified_purchase === 1 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#C7F36B] text-[#111310] text-[10px] font-mono font-bold uppercase">
                          <Check className="w-3 h-3" />
                          <span>Verified</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating
                              ? 'fill-[#C7F36B] text-[#111310]'
                              : 'text-[#858B82]/30'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {rev.title && (
                    <p className="text-sm font-bold text-[#111310]">{rev.title}</p>
                  )}
                  <p className="text-sm text-[#111310]/75 leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#111310]/15">
            <h2 className="font-display text-2xl font-extrabold uppercase text-[#111310] mb-6">
              {t.product.relatedProducts}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed Products */}
        {otherRecent.length > 0 && (
          <section className="mt-14 pt-12 border-t border-[#111310]/15">
            <h2 className="font-display text-2xl font-extrabold uppercase text-[#111310] mb-6">
              {t.product.recentlyViewed}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {otherRecent.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#111310] text-[#F4F3EE] border-t border-[#C7F36B]/30 px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-display font-bold truncate">{title}</p>
          <p className="text-xs font-mono text-[#C7F36B] tabular-nums">
            {formatQar(product.priceQar, lang)}
          </p>
        </div>
        <button
          type="button"
          disabled={product.stock <= 0}
          onClick={handleAdd}
          className="px-5 py-2.5 bg-[#C7F36B] text-[#111310] text-xs font-display font-bold uppercase tracking-wider shrink-0 disabled:opacity-40"
        >
          {product.stock <= 0 ? t.catalog.outOfStock : t.product.addToCart}
        </button>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && hasRealPhotos && (
        <div className="fixed inset-0 z-50 bg-[#111310]/95 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute top-5 end-5 w-11 h-11 bg-[#F4F3EE]/10 text-[#F4F3EE] flex items-center justify-center hover:bg-[#C7F36B] hover:text-[#111310] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {product.images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveMediaIndex((prev) => (prev - 1 + totalImages) % totalImages)
                }
                aria-label="Previous image"
                className="absolute start-4 w-11 h-11 bg-[#F4F3EE]/10 text-[#F4F3EE] flex items-center justify-center hover:bg-[#C7F36B] hover:text-[#111310] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveMediaIndex((prev) => (prev + 1) % totalImages)}
                aria-label="Next image"
                className="absolute end-4 w-11 h-11 bg-[#F4F3EE]/10 text-[#F4F3EE] flex items-center justify-center hover:bg-[#C7F36B] hover:text-[#111310] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <img
            src={product.images[activeMediaIndex]}
            alt={title}
            referrerPolicy="no-referrer"
            className="max-h-[90vh] max-w-[92vw] object-contain"
          />
        </div>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 bg-[#111310]/65 flex items-center justify-center p-4">
          <div className="bg-[#F4F3EE] max-w-lg w-full p-6 sm:p-8 border border-[#111310]">
            <div className="flex items-center justify-between pb-4 border-b border-[#111310]/15">
              <h3 className="font-display text-base font-extrabold uppercase text-[#111310]">
                {t.product.sizeGuide} (cm)
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="p-1 text-[#858B82] hover:text-[#111310]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <table className="w-full text-xs text-start mt-4 tabular-nums">
              <thead>
                <tr className="border-b border-[#111310]/15 text-[#858B82] font-mono uppercase">
                  <th className="py-2 text-start">Size</th>
                  <th className="py-2 text-start">Chest (cm)</th>
                  <th className="py-2 text-start">Length (cm)</th>
                  <th className="py-2 text-start">Shoulder (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111310]/10">
                {[
                  ['XS', '104', '67', '47'],
                  ['S', '110', '70', '49'],
                  ['M', '116', '72', '51'],
                  ['L', '122', '74', '53'],
                  ['XL', '128', '76', '55'],
                  ['XXL', '134', '78', '57'],
                ].map((row) => (
                  <tr key={row[0]}>
                    <td className="py-2.5 font-mono font-bold">{row[0]}</td>
                    <td className="py-2.5">{row[1]}</td>
                    <td className="py-2.5">{row[2]}</td>
                    <td className="py-2.5">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
