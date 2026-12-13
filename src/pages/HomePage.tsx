import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import {
  APPAREL_OVERSIZED_BLACK_URL,
  HERO_CAMPAIGN_VIDEO_URL,
  HERO_REEL_POSTER_URL,
  OFFICIAL_APPAREL_VIDEO_URL,
  OFFICIAL_TSHIRT_IMAGE_URL,
  SUPP_BCAA_AFTERMATH_URL,
  SUPP_CREATINE_DARKLAB_URL,
  SUPP_PREWORKOUT_NITRO_URL,
} from '../data/seedCatalog';
import type { Product } from '../types';

export const HomePage: React.FC = () => {
  const { lang, t, homepage, showToast } = useApp();
  const [supplements, setSupplements] = useState<Product[]>([]);
  const [activewear, setActivewear] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [heroPlaying, setHeroPlaying] = useState(true);

  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const suppCarouselRef = useRef<HTMLDivElement | null>(null);
  const apparelCarouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced && heroVideoRef.current) {
      heroVideoRef.current.pause();
      setHeroPlaying(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [suppRes, appRes] = await Promise.all([
          apiRequest<{ products: Product[] }>('/api/products?type=supplements&limit=10'),
          apiRequest<{ products: Product[] }>('/api/products?type=apparel&limit=10'),
        ]);
        if (active) {
          setSupplements(suppRes.products);
          setActivewear(appRes.products);
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const toggleHeroPlayback = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setHeroPlaying(true);
    } else {
      vid.pause();
      setHeroPlaying(false);
    }
  };

  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.85, 680) * dir * (lang === 'ar' ? -1 : 1);
    el.scrollBy({ left: distance, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await apiRequest('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail.trim(), language: lang }),
      });
      setNewsletterEmail('');
      showToast(t.home.subscribedSuccess);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Subscription failed', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const hero = homepage?.hero;
  const suppCamp = homepage?.supplementCampaign;
  const apparelCamp = homepage?.apparelCampaign;
  const story = homepage?.story;
  const newsletter = homepage?.newsletter;
  const partnerLogos = homepage?.partnerLogos || [];

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const heroVideoSrc = hero?.videoUrl || HERO_CAMPAIGN_VIDEO_URL;
  const heroPosterSrc = hero?.posterImageUrl || HERO_REEL_POSTER_URL;
  const apparelVideoSrc = apparelCamp?.videoUrl || OFFICIAL_APPAREL_VIDEO_URL;

  return (
    <div className="bg-[#F4F3EE] text-[#111310]">
      {/* HERO CAMPAIGN — Full-Bleed Uploaded Hero Background Video */}
      <section className="relative bg-[#111310] text-[#F4F3EE] overflow-hidden md:min-h-[82vh] lg:min-h-[88vh] flex flex-col justify-end">
        <video
          ref={heroVideoRef}
          src={heroVideoSrc}
          poster={heroPosterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="w-full aspect-video md:aspect-auto md:absolute md:inset-0 md:h-full object-cover object-top"
        />

        {/* Contrast scrims keeping upper video vivid while anchoring crisp WCAG AAA text contrast at the bottom */}
        <div
          className={`hidden md:block absolute inset-0 pointer-events-none ${
            lang === 'ar'
              ? 'bg-gradient-to-l from-[#111310]/65 via-[#111310]/20 to-transparent'
              : 'bg-gradient-to-r from-[#111310]/65 via-[#111310]/20 to-transparent'
          }`}
        />
        <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#111310]/95 via-[#111310]/45 to-[#111310]/10 pointer-events-none" />

        {/* Main Hero Editorial Copy & Primary Action anchored at bottom */}
        <div className="relative z-10 md:mt-auto max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-8 md:pt-32 md:pb-10 lg:pb-12">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#C7F36B] mb-4"
            >
              {lang === 'ar'
                ? hero?.kickerAr || 'مجموعة الأداء الرياضي'
                : hero?.kickerEn || 'THE PERFORMANCE COLLECTION'}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="font-display font-extrabold tracking-tight text-[#F4F3EE] uppercase leading-[0.94]"
              style={{ fontSize: 'clamp(2.85rem, 6vw, 5.25rem)', textWrap: 'balance' }}
            >
              {lang === 'ar'
                ? hero?.headlineAr || 'صُممت لترتقي.'
                : hero?.headlineEn || 'BUILT TO RYSE.'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14 }}
              className="mt-5 text-sm sm:text-base font-mono uppercase tracking-[0.22em] text-[#E9EAE4]/90"
            >
              {lang === 'ar'
                ? hero?.subtitleAr || 'ملابس رياضية. مكملات. أداء استثنائي.'
                : hero?.subtitleEn || 'APPAREL. SUPPLEMENTS. PERFORMANCE.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22 }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <Link
                to={hero?.primaryCtaLink || '/supplements'}
                className="px-7 py-4 bg-[#C7F36B] text-[#111310] text-xs font-display font-extrabold uppercase tracking-[0.16em] hover:bg-[#F4F3EE] transition-colors inline-flex items-center gap-2.5 whitespace-nowrap"
              >
                <span>
                  {lang === 'ar'
                    ? hero?.primaryCtaAr || 'تسوق المكملات'
                    : hero?.primaryCtaEn || 'SHOP SUPPLEMENTS'}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                to={hero?.secondaryCtaLink || '/apparel'}
                className="px-7 py-4 border border-[#F4F3EE]/50 bg-[#111310]/55 backdrop-blur-xs text-[#F4F3EE] text-xs font-display font-extrabold uppercase tracking-[0.16em] hover:border-[#C7F36B] hover:bg-[#F4F3EE] hover:text-[#111310] transition-colors whitespace-nowrap"
              >
                {lang === 'ar'
                  ? hero?.secondaryCtaAr || 'استكشف الملابس'
                  : hero?.secondaryCtaEn || 'EXPLORE ACTIVEWEAR'}
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Bottom Architectural Bar & Video Motion Toggle */}
        <div className="relative z-10 border-t border-[#F4F3EE]/15 bg-[#111310]/55 backdrop-blur-xs">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono uppercase tracking-[0.18em] text-[#E9EAE4]/80">
              <span>{lang === 'ar' ? 'الدوحة، قطر' : 'DOHA, QATAR'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ar' ? 'مكملات التمرين' : 'GYM SUPPLEMENTS'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ar' ? 'الملابس الرياضية' : 'ACTIVEWEAR'}</span>
            </div>

            <button
              type="button"
              onClick={toggleHeroPlayback}
              aria-label={heroPlaying ? 'Pause background video' : 'Play background video'}
              className="w-9 h-9 border border-[#F4F3EE]/25 bg-[#111310]/70 text-[#F4F3EE] hover:border-[#C7F36B] hover:text-[#C7F36B] transition-colors flex items-center justify-center shrink-0"
            >
              {heroPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </section>

      {/* SECTION A — SHOP BY CATEGORY (Strictly 2 Main Divisions: GYM SUPPLEMENTS & ACTIVEWEAR) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-[#111310]/15">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#858B82]">
              {lang === 'ar' ? 'قسمان رئيسيان للأداء' : 'TWO CORE DIVISIONS'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111310] mt-1">
              {t.home.featuredCategories}
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-display font-bold uppercase tracking-widest text-[#111310] hover:text-[#858B82] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>{t.nav.shopAll}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: GYM SUPPLEMENTS */}
          <Link
            to="/supplements"
            className="group relative aspect-[4/3] sm:aspect-[16/11] bg-[#111310] overflow-hidden border border-[#111310]/15"
          >
            <img
              src={SUPP_PREWORKOUT_NITRO_URL}
              alt="ATHLOTEX Gym Supplements"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-85 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111310]/95 via-[#111310]/35 to-transparent" />
            <div className="absolute bottom-6 start-6 end-6 sm:bottom-8 sm:start-8 sm:end-8 flex flex-col gap-3">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#C7F36B]">
                {lang === 'ar' ? '01 · تغذية نقية' : '01 · CLEAN PERFORMANCE NUTRITION'}
              </p>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#F4F3EE]">
                    {t.home.supplementsCategories}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E9EAE4]/80 mt-1">
                    {lang === 'ar'
                      ? 'واي بروتين · كرياتين · ما قبل التمرين · أحماض أمينية'
                      : 'Whey Protein · Creatine · Pre-Workout · Hydration'}
                  </p>
                </div>
                <span className="px-4 py-2.5 bg-[#C7F36B] text-[#111310] text-[11px] font-display font-extrabold uppercase tracking-widest inline-flex items-center gap-1.5 shrink-0">
                  <span>{lang === 'ar' ? 'تسوق' : 'SHOP'}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>

          {/* Card 2: ACTIVEWEAR */}
          <Link
            to="/apparel"
            className="group relative aspect-[4/3] sm:aspect-[16/11] bg-[#111310] overflow-hidden border border-[#111310]/15"
          >
            <img
              src={APPAREL_OVERSIZED_BLACK_URL}
              alt="ATHLOTEX Activewear"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top opacity-90 group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111310]/95 via-[#111310]/30 to-transparent" />
            <div className="absolute bottom-6 start-6 end-6 sm:bottom-8 sm:start-8 sm:end-8 flex flex-col gap-3">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#C7F36B]">
                {lang === 'ar' ? '02 · ملابس ثقيلة بوزن 280+ جم' : '02 · 280+ GSM ENGINEERED APPAREL'}
              </p>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#F4F3EE]">
                    {t.home.apparelCategories}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E9EAE4]/80 mt-1">
                    {lang === 'ar'
                      ? 'تيشيرتات · شورتات · بولو · سراويل · تانك بدون أكمام'
                      : 'T-Shirts · Shorts · Polo · Trousers · Cut-Off Tanks'}
                  </p>
                </div>
                <span className="px-4 py-2.5 bg-[#C7F36B] text-[#111310] text-[11px] font-display font-extrabold uppercase tracking-widest inline-flex items-center gap-1.5 shrink-0">
                  <span>{lang === 'ar' ? 'تسوق' : 'SHOP'}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* SECTION B — TRENDING SUPPLEMENTS CAROUSEL */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 pb-4 border-b border-[#111310]/15">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#858B82]">
              {t.home.trendingSupplementsSub}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111310] mt-1">
              {t.home.trendingSupplements}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(suppCarouselRef, -1)}
              aria-label="Scroll left"
              className="w-9 h-9 border border-[#111310]/20 bg-[#E9EAE4] hover:bg-[#111310] hover:text-[#F4F3EE] flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(suppCarouselRef, 1)}
              aria-label="Scroll right"
              className="w-9 h-9 border border-[#111310]/20 bg-[#E9EAE4] hover:bg-[#111310] hover:text-[#F4F3EE] flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
            <Link
              to="/supplements"
              className="ms-2 px-4 py-2 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-[11px] font-display font-bold uppercase tracking-widest transition-colors whitespace-nowrap"
            >
              {t.home.viewAll}
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] bg-[#E9EAE4] animate-pulse" />
            ))}
          </div>
        ) : (
          <div
            ref={suppCarouselRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
            {supplements.map((product) => (
              <div
                key={product.id}
                className="w-[78vw] sm:w-[46vw] lg:w-[23.5%] shrink-0 snap-start"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION C — FUEL YOUR NEXT LEVEL. (Asymmetric Supplement Photography Showcase, No Video) */}
      <section className="bg-[#111310] text-[#F4F3EE] my-8 border-y border-[#F4F3EE]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Side: One Large Gym Supplement Image Matching Right Column Height */}
            <Link
              to="/supplements?category=pre-workout"
              className="lg:col-span-6 group relative block aspect-[4/5] lg:aspect-auto lg:min-h-[620px] bg-[#181A16] border border-[#F4F3EE]/15 overflow-hidden"
            >
              <img
                src={suppCamp?.posterImageUrl || SUPP_PREWORKOUT_NITRO_URL}
                alt={
                  lang === 'ar'
                    ? 'مكمل ما قبل التمرين من أثلوتيكس'
                    : 'ATHLOTEX Nitro Surge Pre-Workout'
                }
                referrerPolicy="no-referrer"
                className="lg:absolute lg:inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111310]/85 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-6 start-6 end-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#C7F36B]">
                    {lang === 'ar' ? 'سلسلة ما قبل التمرين' : 'PRE-WORKOUT SERIES'}
                  </p>
                  <p className="font-display text-lg sm:text-xl font-extrabold uppercase tracking-tight text-[#F4F3EE] mt-1">
                    {lang === 'ar' ? 'نيترو سيرج · 30 حصة' : 'Nitro Surge Performance'}
                  </p>
                </div>
              </div>
            </Link>

            {/* Right Side: Short Title + Button at Top, Two Equal-Height Supplement Images Below */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#C7F36B]">
                  {lang === 'ar'
                    ? suppCamp?.kickerAr || 'قسم المكملات الرياضية'
                    : suppCamp?.kickerEn || 'GYM SUPPLEMENTS DIVISION'}
                </p>
                <h2
                  className="font-display font-extrabold uppercase tracking-tight leading-[1.0]"
                  style={{ fontSize: 'clamp(2.1rem, 4vw, 3.4rem)', textWrap: 'balance' }}
                >
                  {lang === 'ar'
                    ? suppCamp?.headlineAr || 'زوّد أداءك للمستوى التالي.'
                    : suppCamp?.headlineEn || 'FUEL YOUR NEXT LEVEL.'}
                </h2>
                <div className="pt-1">
                  <Link
                    to={suppCamp?.ctaLink || '/supplements'}
                    className="px-7 py-4 bg-[#C7F36B] text-[#111310] text-xs font-display font-extrabold uppercase tracking-[0.16em] hover:bg-[#F4F3EE] transition-colors inline-flex items-center gap-2.5 whitespace-nowrap"
                  >
                    <span>
                      {lang === 'ar'
                        ? suppCamp?.ctaAr || 'تسوق المكملات'
                        : suppCamp?.ctaEn || 'SHOP SUPPLEMENTS'}
                    </span>
                    <ArrowIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:gap-5 flex-1">
                <Link
                  to="/supplements?category=bcaa-amino-acids"
                  className="group relative block aspect-[3/4] lg:aspect-auto lg:h-full bg-[#181A16] border border-[#F4F3EE]/15 overflow-hidden"
                >
                  <img
                    src={SUPP_BCAA_AFTERMATH_URL}
                    alt={
                      lang === 'ar'
                        ? 'مكمل الأحماض الأمينية للاستشفاء'
                        : 'ATHLOTEX Recovery & BCAA Supplement'
                    }
                    referrerPolicy="no-referrer"
                    className="lg:absolute lg:inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111310]/85 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 start-4 end-4">
                    <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C7F36B]">
                      {lang === 'ar' ? 'الأحماض والاستشفاء' : 'RECOVERY & BCAA'}
                    </p>
                  </div>
                </Link>

                <Link
                  to="/supplements?category=creatine"
                  className="group relative block aspect-[3/4] lg:aspect-auto lg:h-full bg-[#181A16] border border-[#F4F3EE]/15 overflow-hidden"
                >
                  <img
                    src={SUPP_CREATINE_DARKLAB_URL}
                    alt={
                      lang === 'ar'
                        ? 'كرياتين مونوهيدرات نقي'
                        : 'ATHLOTEX Pure Creatine Monohydrate'
                    }
                    referrerPolicy="no-referrer"
                    className="lg:absolute lg:inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111310]/85 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 start-4 end-4">
                    <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#C7F36B]">
                      {lang === 'ar' ? 'كرياتين نقي' : 'PURE CREATINE'}
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION D — THE ACTIVEWEAR EDIT (Featuring Uploaded Apparel Photography & Carousel) */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 pb-4 border-b border-[#111310]/15">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#858B82]">
              {t.home.activewearEditSub}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111310] mt-1">
              {t.home.activewearEdit}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(apparelCarouselRef, -1)}
              aria-label="Scroll left"
              className="w-9 h-9 border border-[#111310]/20 bg-[#E9EAE4] hover:bg-[#111310] hover:text-[#F4F3EE] flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(apparelCarouselRef, 1)}
              aria-label="Scroll right"
              className="w-9 h-9 border border-[#111310]/20 bg-[#E9EAE4] hover:bg-[#111310] hover:text-[#F4F3EE] flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
            <Link
              to="/apparel"
              className="ms-2 px-4 py-2 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-[11px] font-display font-bold uppercase tracking-widest transition-colors whitespace-nowrap"
            >
              {t.home.viewAll}
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[4/5] bg-[#E9EAE4] animate-pulse" />
            ))}
          </div>
        ) : (
          <div
            ref={apparelCarouselRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
            {activewear.map((product) => (
              <div
                key={product.id}
                className="w-[78vw] sm:w-[46vw] lg:w-[23.5%] shrink-0 snap-start"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION E — ACTIVEWEAR CAMPAIGN VIDEO (Full-Width Dark Section) */}
      <section className="relative bg-[#111310] text-[#F4F3EE] overflow-hidden min-h-[480px] lg:min-h-[600px] flex items-center my-8">
        <video
          src={apparelVideoSrc}
          poster={apparelCamp?.posterImageUrl || APPAREL_OVERSIZED_BLACK_URL}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
        />
        <div
          className={`absolute inset-0 pointer-events-none ${
            lang === 'ar'
              ? 'bg-gradient-to-l from-[#111310]/95 via-[#111310]/60 to-[#111310]/20'
              : 'bg-gradient-to-r from-[#111310]/95 via-[#111310]/60 to-[#111310]/20'
          }`}
        />

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="max-w-xl space-y-5">
            <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#C7F36B]">
              {lang === 'ar'
                ? apparelCamp?.kickerAr || 'قسم الملابس الرياضية'
                : apparelCamp?.kickerEn || 'ACTIVEWEAR DIVISION'}
            </p>
            <h2
              className="font-display font-extrabold uppercase tracking-tight leading-[1.0]"
              style={{ fontSize: 'clamp(2.1rem, 4.4vw, 3.75rem)', textWrap: 'balance' }}
            >
              {lang === 'ar'
                ? apparelCamp?.headlineAr || 'صُنعت لتتحرك.'
                : apparelCamp?.headlineEn || 'MADE TO MOVE.'}
            </h2>
            <p className="text-sm sm:text-base text-[#E9EAE4]/85 leading-relaxed">
              {lang === 'ar'
                ? apparelCamp?.descriptionAr
                : apparelCamp?.descriptionEn}
            </p>
            <div className="pt-2">
              <Link
                to={apparelCamp?.ctaLink || '/apparel'}
                className="px-7 py-4 bg-[#C7F36B] text-[#111310] text-xs font-display font-extrabold uppercase tracking-[0.16em] hover:bg-[#F4F3EE] transition-colors inline-flex items-center gap-2.5"
              >
                <span>
                  {lang === 'ar'
                    ? apparelCamp?.ctaAr || 'تسوق الملابس الرياضية'
                    : apparelCamp?.ctaEn || 'SHOP ACTIVEWEAR'}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F — EDITORIAL BRAND STATEMENT */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#E9EAE4] border border-[#111310]/15 items-stretch">
          <div className="lg:col-span-6 relative min-h-[380px] bg-[#111310] overflow-hidden">
            <img
              src={story?.imageUrl || OFFICIAL_TSHIRT_IMAGE_URL}
              alt="ATHLOTEX Performance Standard"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center gap-6">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#858B82]">
              {lang === 'ar'
                ? story?.kickerAr || 'الدوحة، قطر · الهوية الرسمية'
                : story?.kickerEn || 'DOHA, QATAR · EST. ATHLOTEX'}
            </p>
            <h2
              className="font-display font-extrabold uppercase tracking-tight text-[#111310] leading-[1.04]"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.75rem)', textWrap: 'balance' }}
            >
              {lang === 'ar'
                ? story?.titleAr || 'أكثر من مجرد ملابس. أكثر من مجرد مكملات.'
                : story?.titleEn || 'MORE THAN WHAT YOU WEAR. MORE THAN WHAT YOU TAKE.'}
            </h2>
            <p className="text-base sm:text-lg text-[#111310]/80 font-medium leading-relaxed">
              {lang === 'ar'
                ? story?.bodyAr || 'الأداء أسلوب حياة. اجعل كل حركة ذات أثر.'
                : story?.bodyEn || 'Performance is a lifestyle. Make every move count.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="px-6 py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] transition-colors text-xs font-display font-extrabold uppercase tracking-widest inline-flex items-center gap-2"
              >
                <span>{t.nav.about}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/gym-collaboration"
                className="px-6 py-3.5 border border-[#111310]/30 text-[#111310] hover:border-[#111310] transition-colors text-xs font-display font-extrabold uppercase tracking-widest"
              >
                {t.home.becomePartner}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION G — TOGETHER WE RYSE ABOVE (Infinite RTL Partner Marquee — Verified Assets Only) */}
      <section className="border-y border-[#111310]/15 bg-[#E9EAE4] py-14 lg:py-16 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#858B82]">
              {t.home.gymBannerKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111310] mt-1">
              {t.home.partnersTitle}
            </h2>
            <p className="text-sm text-[#858B82] mt-1">{t.home.partnersSub}</p>
          </div>
          <Link
            to="/gym-collaboration"
            className="px-6 py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] transition-colors text-xs font-display font-extrabold uppercase tracking-widest inline-flex items-center gap-2 self-start sm:self-auto shrink-0"
          >
            <span>{t.home.becomePartner}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>

        {partnerLogos.length > 0 && (
          <div className="athlotex-marquee-wrap" dir="ltr">
            <div className="athlotex-marquee-track py-2">
              {[...partnerLogos, ...partnerLogos].map((partner, idx) => (
                <Link
                  key={`${partner.id}-${idx}`}
                  to={partner.href || '/gym-collaboration'}
                  className="mx-3 w-56 sm:w-64 shrink-0 bg-[#F4F3EE] border border-[#111310]/15 hover:border-[#111310] p-3 flex items-center gap-3.5 transition-colors"
                >
                  <div className="w-14 h-14 bg-[#E9EAE4] border border-[#111310]/10 shrink-0 overflow-hidden">
                    <img
                      src={partner.imageUrl}
                      alt={partner.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-xs font-extrabold uppercase tracking-wide text-[#111310] truncate">
                      {partner.name}
                    </p>
                    {partner.subtitle && (
                      <p className="text-[11px] text-[#858B82] truncate mt-0.5">
                        {partner.subtitle}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION H — STAY IN THE MOVEMENT (Newsletter Signup) */}
      <section className="bg-[#111310] text-[#F4F3EE] border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#C7F36B]">
              ATHLOTEX · DOHA, QATAR
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight mt-2">
              {lang === 'ar'
                ? newsletter?.titleAr || 'كن جزءاً من الحركة.'
                : newsletter?.titleEn || 'STAY IN THE MOVEMENT.'}
            </h2>
            <p className="text-sm sm:text-base text-[#858B82] mt-2 leading-relaxed">
              {lang === 'ar'
                ? newsletter?.subtitleAr ||
                  'احصل على تحديثات أحدث الإصدارات والمنتجات والعروض الحصرية.'
                : newsletter?.subtitleEn ||
                  'Get updates on new drops, products, and exclusive offers.'}
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="w-full max-w-lg flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder={t.home.emailPlaceholder}
              className="flex-1 px-4 py-4 bg-white/5 border border-white/25 text-sm text-[#F4F3EE] placeholder:text-[#858B82] focus:border-[#C7F36B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-7 py-4 bg-[#C7F36B] text-[#111310] hover:bg-[#F4F3EE] text-xs font-display font-extrabold uppercase tracking-widest transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {t.home.subscribe}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
