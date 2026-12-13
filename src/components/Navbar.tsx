import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  Globe,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  APPAREL_OVERSIZED_BLACK_URL,
  SUPP_PREWORKOUT_NITRO_URL,
} from '../data/seedCatalog';
import { BrandLogo } from './BrandLogo';

type MegaMenuKind = 'supplements' | 'apparel' | null;

const SUPPLEMENT_MENU_CATEGORIES = [
  { slug: 'whey-protein', labelEn: 'Whey Protein', labelAr: 'واي بروتين' },
  { slug: 'creatine', labelEn: 'Creatine', labelAr: 'كرياتين' },
  { slug: 'pre-workout', labelEn: 'Pre-Workout', labelAr: 'ما قبل التمرين' },
  { slug: 'bcaa-amino-acids', labelEn: 'BCAA & Amino Acids', labelAr: 'أحماض أمينية و BCAA' },
  { slug: 'vitamins-wellness', labelEn: 'Vitamins & Wellness', labelAr: 'فيتامينات وصحة' },
  { slug: 'mass-gainers', labelEn: 'Mass Gainers', labelAr: 'زيادة الكتلة' },
  { slug: 'hydration-recovery', labelEn: 'Hydration & Recovery', labelAr: 'الترطيب والاستشفاء' },
];

const ACTIVEWEAR_MENU_CATEGORIES = [
  { slug: 't-shirts', labelEn: 'T-Shirts', labelAr: 'تيشيرتات' },
  { slug: 'shorts', labelEn: 'Shorts', labelAr: 'شورتات' },
  { slug: 'polo', labelEn: 'Polo', labelAr: 'بولو' },
  { slug: 'trousers', labelEn: 'Trousers', labelAr: 'سراويل طويلة' },
  { slug: 'pants', labelEn: 'Pants', labelAr: 'بناطيل رياضية' },
  { slug: 'sleeveless-t-shirts', labelEn: 'Sleeveless T-Shirts', labelAr: 'تيشيرتات بدون أكمام' },
  { slug: 'caps', labelEn: 'Caps', labelAr: 'قبعات' },
];

export const Navbar: React.FC = () => {
  const {
    lang,
    setLang,
    t,
    homepage,
    cartCount,
    setIsCartOpen,
    wishlistIds,
    cartTargetRef,
    cartPulseKey,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<'supplements' | 'apparel' | null>(
    null
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMega, setActiveMega] = useState<MegaMenuKind>(null);
  const closeTimerRef = useRef<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setActiveMega(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const openMega = (kind: MegaMenuKind) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setActiveMega(kind);
  };

  const scheduleCloseMega = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMega(null);
    }, 150);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      navigate(`/shop?search=${encodeURIComponent(q)}`);
    } else {
      navigate('/shop');
    }
  };

  const promoEnabled = homepage?.promoBanner?.enabled ?? true;
  const promoText =
    lang === 'ar'
      ? homepage?.promoBanner?.textAr || ''
      : homepage?.promoBanner?.textEn || '';

  return (
    <header
      className="sticky top-0 z-40 w-full bg-[#111310] text-[#F4F3EE] border-b border-white/10"
      onMouseLeave={scheduleCloseMega}
    >
      {/* Top Announcement Strip */}
      {promoEnabled && promoText && (
        <div className="bg-[#C7F36B] text-[#111310] text-[11px] font-display font-bold uppercase tracking-[0.14em] py-1.5 px-4 text-center">
          {promoText}
        </div>
      )}

      {/* Primary Navigation Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-4">
        {/* Left: Mobile Trigger + Editable Michroma Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-2 -ms-2 text-[#F4F3EE] hover:text-[#C7F36B] transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/" aria-label="ATHLOTEX Home" className="shrink-0 py-1">
            <BrandLogo variant="dark" />
          </Link>
        </div>

        {/* Center Navigation Links (Large, Bold, Readable) */}
        <nav className="hidden lg:flex items-center gap-7 xl:gap-9 text-[13px] font-display font-bold uppercase tracking-[0.12em]">
          {/* SUPPLEMENTS Mega Menu Trigger */}
          <div
            className="relative py-6"
            onMouseEnter={() => openMega('supplements')}
          >
            <Link
              to="/supplements"
              className={`inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                activeMega === 'supplements' || location.pathname === '/supplements'
                  ? 'text-[#C7F36B]'
                  : 'text-[#F4F3EE] hover:text-[#C7F36B]'
              }`}
            >
              <span>{t.nav.supplements}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  activeMega === 'supplements' ? 'rotate-180' : ''
                }`}
              />
            </Link>
          </div>

          {/* ACTIVEWEAR Mega Menu Trigger */}
          <div
            className="relative py-6"
            onMouseEnter={() => openMega('apparel')}
          >
            <Link
              to="/apparel"
              className={`inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                activeMega === 'apparel' || location.pathname === '/apparel'
                  ? 'text-[#C7F36B]'
                  : 'text-[#F4F3EE] hover:text-[#C7F36B]'
              }`}
            >
              <span>{t.nav.apparel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  activeMega === 'apparel' ? 'rotate-180' : ''
                }`}
              />
            </Link>
          </div>

          <Link
            to="/new-arrivals"
            onMouseEnter={() => setActiveMega(null)}
            className={`whitespace-nowrap py-6 transition-colors ${
              location.pathname === '/new-arrivals'
                ? 'text-[#C7F36B]'
                : 'text-[#F4F3EE] hover:text-[#C7F36B]'
            }`}
          >
            {t.nav.newArrivals}
          </Link>

          <Link
            to="/best-sellers"
            onMouseEnter={() => setActiveMega(null)}
            className={`whitespace-nowrap py-6 transition-colors ${
              location.pathname === '/best-sellers'
                ? 'text-[#C7F36B]'
                : 'text-[#F4F3EE] hover:text-[#C7F36B]'
            }`}
          >
            {t.nav.bestSellers}
          </Link>

          <Link
            to="/about"
            onMouseEnter={() => setActiveMega(null)}
            className={`whitespace-nowrap py-6 transition-colors ${
              location.pathname === '/about'
                ? 'text-[#C7F36B]'
                : 'text-[#F4F3EE] hover:text-[#C7F36B]'
            }`}
          >
            {t.nav.about}
          </Link>
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveMega(null);
              setSearchOpen((s) => !s);
            }}
            aria-label="Search"
            className="p-2 text-[#F4F3EE] hover:text-[#C7F36B] transition-colors"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.85} />
          </button>

          <Link
            to="/account"
            aria-label={t.nav.account}
            className="hidden sm:inline-flex p-2 text-[#F4F3EE] hover:text-[#C7F36B] transition-colors"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.85} />
          </Link>

          <Link
            to="/wishlist"
            aria-label={t.nav.wishlist}
            className="relative hidden sm:inline-flex p-2 text-[#F4F3EE] hover:text-[#C7F36B] transition-colors"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.85} />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1.5 end-1.5 w-1.5 h-1.5 bg-[#C7F36B] rounded-full" />
            )}
          </Link>

          <motion.button
            ref={cartTargetRef}
            key={cartPulseKey}
            animate={cartPulseKey > 0 ? { scale: [1, 1.12, 1] } : {}}
            transition={{ duration: 0.25 }}
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={t.nav.cart}
            className="relative p-2 text-[#F4F3EE] hover:text-[#C7F36B] transition-colors inline-flex items-center gap-1.5"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.85} />
            <span className="text-[11px] font-mono font-bold tabular-nums px-1.5 py-0.5 bg-[#C7F36B] text-[#111310] leading-none">
              {cartCount}
            </span>
          </motion.button>

          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="ms-1 px-2.5 py-1.5 text-[11px] font-mono font-bold border border-white/25 hover:border-[#C7F36B] hover:text-[#C7F36B] transition-colors inline-flex items-center gap-1"
            aria-label="Toggle language"
          >
            <Globe className="w-3 h-3" />
            <span>{lang === 'en' ? 'AR' : 'EN'}</span>
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu Panel */}
      <AnimatePresence>
        {activeMega && (
          <motion.div
            key={activeMega}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => openMega(activeMega)}
            onMouseLeave={scheduleCloseMega}
            className="hidden lg:block absolute inset-x-0 top-full bg-[#F4F3EE] text-[#111310] border-b border-[#111310]/15 shadow-2xl"
          >
            <div className="max-w-[1440px] mx-auto px-10 py-10 grid grid-cols-12 gap-8 items-start">
              {/* Col 1: Shop */}
              <div className="col-span-3 space-y-4 border-e border-[#858B82]/25 pe-6">
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#858B82]">
                  {lang === 'ar' ? 'تسوق' : 'SHOP'}
                </p>
                <div className="flex flex-col gap-3 text-sm font-display font-bold uppercase tracking-wide">
                  <Link
                    to={activeMega === 'supplements' ? '/supplements' : '/apparel'}
                    onClick={() => setActiveMega(null)}
                    className="hover:text-[#858B82] transition-colors flex items-center justify-between"
                  >
                    <span>
                      {activeMega === 'supplements'
                        ? lang === 'ar'
                          ? 'جميع المكملات'
                          : 'Shop All Supplements'
                        : lang === 'ar'
                        ? 'جميع الملابس الرياضية'
                        : 'Shop All Activewear'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                  <Link
                    to={`${
                      activeMega === 'supplements' ? '/supplements' : '/apparel'
                    }?new=true`}
                    onClick={() => setActiveMega(null)}
                    className="hover:text-[#858B82] transition-colors"
                  >
                    {t.nav.newArrivals}
                  </Link>
                  <Link
                    to={`${
                      activeMega === 'supplements' ? '/supplements' : '/apparel'
                    }?best=true`}
                    onClick={() => setActiveMega(null)}
                    className="hover:text-[#858B82] transition-colors"
                  >
                    {t.nav.bestSellers}
                  </Link>
                  <Link
                    to="/gym-collaboration"
                    onClick={() => setActiveMega(null)}
                    className="pt-2 border-t border-[#858B82]/25 text-xs font-mono text-[#111310] hover:underline"
                  >
                    {t.nav.gymPartnership} →
                  </Link>
                </div>
              </div>

              {/* Col 2: By Category */}
              <div className="col-span-5 space-y-4">
                <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#858B82]">
                  {lang === 'ar' ? 'حسب القسم' : 'BY CATEGORY'}
                </p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {(activeMega === 'supplements'
                    ? SUPPLEMENT_MENU_CATEGORIES
                    : ACTIVEWEAR_MENU_CATEGORIES
                  ).map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`${
                        activeMega === 'supplements' ? '/supplements' : '/apparel'
                      }?category=${cat.slug}`}
                      onClick={() => setActiveMega(null)}
                      className="text-sm font-semibold text-[#111310] hover:translate-x-1 rtl:hover:-translate-x-1 transition-transform inline-flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 bg-[#C7F36B] border border-[#111310]/20" />
                      <span>{lang === 'ar' ? cat.labelAr : cat.labelEn}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Col 3: Campaign Promo Spot */}
              <div className="col-span-4">
                <Link
                  to={activeMega === 'supplements' ? '/supplements' : '/apparel'}
                  onClick={() => setActiveMega(null)}
                  className="group relative block aspect-[16/9] overflow-hidden bg-[#111310]"
                >
                  <img
                    src={
                      activeMega === 'supplements'
                        ? SUPP_PREWORKOUT_NITRO_URL
                        : APPAREL_OVERSIZED_BLACK_URL
                    }
                    alt={
                      activeMega === 'supplements'
                        ? 'ATHLOTEX Supplements'
                        : 'ATHLOTEX Activewear'
                    }
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center opacity-85 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111310] via-[#111310]/35 to-transparent" />
                  <div className="absolute bottom-4 start-5 end-5 flex items-end justify-between text-[#F4F3EE]">
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#C7F36B]">
                        {activeMega === 'supplements'
                          ? 'GYM SUPPLEMENTS'
                          : 'ACTIVEWEAR · DROP 01'}
                      </p>
                      <p className="text-base font-display font-extrabold uppercase mt-1">
                        {activeMega === 'supplements'
                          ? lang === 'ar'
                            ? 'زوّد أداءك للمستوى التالي'
                            : 'FUEL YOUR NEXT LEVEL'
                          : lang === 'ar'
                          ? 'صُنعت لتتحرك'
                          : 'MADE TO MOVE'}
                      </p>
                    </div>
                    <span className="px-3 py-1.5 bg-[#C7F36B] text-[#111310] text-[10px] font-display font-extrabold uppercase tracking-widest">
                      {lang === 'ar' ? 'تسوق' : 'SHOP'}
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="border-t border-white/10 bg-[#111310] px-4 py-3.5"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-[#C7F36B] shrink-0" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="flex-1 bg-transparent text-sm text-[#F4F3EE] placeholder:text-[#858B82] focus:outline-none py-1.5"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#C7F36B] text-[#111310] text-xs font-display font-extrabold uppercase tracking-widest"
              >
                {lang === 'ar' ? 'بحث' : 'Search'}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2 text-[#858B82] hover:text-[#F4F3EE]"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/70"
            />
            <motion.div
              initial={{ x: lang === 'ar' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: lang === 'ar' ? '100%' : '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[86vw] max-w-sm bg-[#111310] text-[#F4F3EE] h-full flex flex-col justify-between p-6 overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <BrandLogo variant="dark" className="text-base" />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="p-1.5 text-[#858B82] hover:text-[#C7F36B]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Mobile Search */}
                <form onSubmit={handleSearchSubmit} className="flex border border-white/15">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.nav.searchPlaceholder}
                    className="flex-1 bg-transparent px-3 py-2 text-xs text-[#F4F3EE] placeholder:text-[#858B82] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Search"
                    className="px-3 bg-[#C7F36B] text-[#111310]"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </form>

                {/* Mobile Accordions for Supplements & Activewear */}
                <nav className="flex flex-col divide-y divide-white/10 text-sm font-display font-bold uppercase tracking-wider">
                  <div className="py-3">
                    <button
                      type="button"
                      onClick={() =>
                        setMobileAccordion(
                          mobileAccordion === 'supplements' ? null : 'supplements'
                        )
                      }
                      className="w-full flex items-center justify-between text-start hover:text-[#C7F36B]"
                    >
                      <span>{t.nav.supplements}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          mobileAccordion === 'supplements' ? 'rotate-180 text-[#C7F36B]' : ''
                        }`}
                      />
                    </button>
                    {mobileAccordion === 'supplements' && (
                      <div className="mt-3 ps-3 flex flex-col gap-2.5 text-xs font-sans font-medium normal-case text-[#E9EAE4]/85">
                        <Link to="/supplements" className="font-bold text-[#C7F36B]">
                          {lang === 'ar' ? 'تسوق جميع المكملات' : 'Shop All Supplements'}
                        </Link>
                        {SUPPLEMENT_MENU_CATEGORIES.map((c) => (
                          <Link
                            key={c.slug}
                            to={`/supplements?category=${c.slug}`}
                            className="hover:text-[#C7F36B]"
                          >
                            {lang === 'ar' ? c.labelAr : c.labelEn}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="py-3">
                    <button
                      type="button"
                      onClick={() =>
                        setMobileAccordion(mobileAccordion === 'apparel' ? null : 'apparel')
                      }
                      className="w-full flex items-center justify-between text-start hover:text-[#C7F36B]"
                    >
                      <span>{t.nav.apparel}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          mobileAccordion === 'apparel' ? 'rotate-180 text-[#C7F36B]' : ''
                        }`}
                      />
                    </button>
                    {mobileAccordion === 'apparel' && (
                      <div className="mt-3 ps-3 flex flex-col gap-2.5 text-xs font-sans font-medium normal-case text-[#E9EAE4]/85">
                        <Link to="/apparel" className="font-bold text-[#C7F36B]">
                          {lang === 'ar' ? 'تسوق جميع الملابس الرياضية' : 'Shop All Activewear'}
                        </Link>
                        {ACTIVEWEAR_MENU_CATEGORIES.map((c) => (
                          <Link
                            key={c.slug}
                            to={`/apparel?category=${c.slug}`}
                            className="hover:text-[#C7F36B]"
                          >
                            {lang === 'ar' ? c.labelAr : c.labelEn}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link to="/new-arrivals" className="py-3 hover:text-[#C7F36B]">
                    {t.nav.newArrivals}
                  </Link>
                  <Link to="/best-sellers" className="py-3 hover:text-[#C7F36B]">
                    {t.nav.bestSellers}
                  </Link>
                  <Link to="/about" className="py-3 hover:text-[#C7F36B]">
                    {t.nav.about}
                  </Link>
                  <Link to="/gym-collaboration" className="py-3 text-[#C7F36B]">
                    {t.nav.gymPartnership}
                  </Link>
                </nav>
              </div>

              <div className="pt-6 border-t border-white/10 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/account"
                    className="py-2.5 text-center border border-white/20 hover:border-[#C7F36B]"
                  >
                    {t.nav.account}
                  </Link>
                  <Link
                    to="/wishlist"
                    className="py-2.5 text-center border border-white/20 hover:border-[#C7F36B]"
                  >
                    {t.nav.wishlist} ({wishlistIds.length})
                  </Link>
                </div>
                <Link
                  to="/track-order"
                  className="block py-2 text-center text-[#858B82] hover:text-[#F4F3EE]"
                >
                  {t.nav.trackOrder}
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
