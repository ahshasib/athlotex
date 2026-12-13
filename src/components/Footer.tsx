import React from 'react';
import { Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { lang, setLang, t, homepage, settings } = useApp();

  const brandDescription =
    lang === 'ar'
      ? homepage?.footer?.brandDescriptionAr
      : homepage?.footer?.brandDescriptionEn;

  const copyright =
    lang === 'ar'
      ? homepage?.footer?.copyrightAr
      : homepage?.footer?.copyrightEn;

  return (
    <footer className="bg-[#111310] text-[#F4F3EE] border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
        {/* Brand Summary */}
        <div className="lg:col-span-4 space-y-5">
          <BrandLogo variant="dark" className="text-xl" />
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C7F36B]">
            BUILT TO RYSE · APPAREL. SUPPLEMENTS. PERFORMANCE.
          </p>
          <p className="text-sm leading-relaxed text-[#858B82] max-w-sm">
            {brandDescription ||
              'ATHLOTEX — Gym Supplements & Activewear engineered in Doha, Qatar.'}
          </p>

          <div className="flex items-center gap-3 pt-1">
            <a
              href={settings?.instagramUrl || 'https://www.instagram.com/athlotex/'}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ATHLOTEX Instagram"
              className="w-9 h-9 border border-white/20 flex items-center justify-center hover:border-[#C7F36B] hover:text-[#C7F36B] transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={
                settings?.facebookUrl ||
                'https://www.facebook.com/profile.php?id=61594997451363'
              }
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ATHLOTEX Facebook"
              className="w-9 h-9 border border-white/20 flex items-center justify-center hover:border-[#C7F36B] hover:text-[#C7F36B] transition-colors"
            >
              <Facebook className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Column 1: Only 2 Main Categories + Drops */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#F4F3EE]">
            {t.footer.shopTitle}
          </h3>
          <ul className="space-y-2.5 text-sm text-[#858B82]">
            <li>
              <Link to="/supplements" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.supplements}
              </Link>
            </li>
            <li>
              <Link to="/apparel" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.apparel}
              </Link>
            </li>
            <li>
              <Link to="/new-arrivals" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.newArrivals}
              </Link>
            </li>
            <li>
              <Link to="/best-sellers" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.bestSellers}
              </Link>
            </li>
            <li>
              <Link to="/shop" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.shopAll}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 2: Brand & Partnerships */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#F4F3EE]">
            {t.footer.brandTitle}
          </h3>
          <ul className="space-y-2.5 text-sm text-[#858B82]">
            <li>
              <Link to="/about" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.about}
              </Link>
            </li>
            <li>
              <Link to="/gym-collaboration" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.gymPartnership}
              </Link>
            </li>
            <li>
              <Link to="/track-order" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.trackOrder}
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[#C7F36B] transition-colors">
                {t.nav.contact}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Legal & Admin */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#F4F3EE]">
            {t.footer.legalTitle}
          </h3>
          <ul className="space-y-2.5 text-sm text-[#858B82]">
            <li>
              <Link to="/shipping-returns" className="hover:text-[#C7F36B] transition-colors">
                {t.footer.shippingReturns}
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-[#C7F36B] transition-colors">
                {t.footer.privacy}
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-[#C7F36B] transition-colors">
                {t.footer.terms}
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-[#C7F36B] transition-colors">
                {t.footer.adminPortal}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Doha HQ */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#F4F3EE]">
            {t.footer.connectTitle}
          </h3>
          <ul className="space-y-3 text-sm text-[#858B82]">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#C7F36B]" />
              <span>
                {lang === 'ar'
                  ? settings?.businessAddressAr || 'الدوحة، قطر، 1000'
                  : settings?.businessAddressEn || 'Doha, Qatar, 1000'}
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 shrink-0 text-[#C7F36B]" />
              <a
                href={settings?.whatsappLink || 'https://wa.me/97455491690'}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="hover:text-[#C7F36B] transition-colors"
              >
                {settings?.whatsappNumber || '+974 5549 1690'}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 shrink-0 text-[#C7F36B]" />
              <a
                href={`mailto:${settings?.contactEmail || 'athlotexadmin@gmail.com'}`}
                className="hover:text-[#C7F36B] transition-colors break-all"
              >
                {settings?.contactEmail || 'athlotexadmin@gmail.com'}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal & Payment Strip */}
      <div className="border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#858B82]">
          <p>{copyright || '© ATHLOTEX Doha, Qatar. All rights reserved.'}</p>

          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-[11px] font-mono uppercase tracking-wider">QAR · Doha</span>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#F4F3EE]">
              Apple Pay · Visa · Mastercard · COD (Demo)
            </span>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="px-2.5 py-1 border border-white/20 text-[#F4F3EE] hover:border-[#C7F36B] hover:text-[#C7F36B] text-[11px] font-mono uppercase"
            >
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
