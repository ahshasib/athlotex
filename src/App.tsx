import React, { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { GymCollaborationPage } from './pages/GymCollaborationPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AccountPage } from './pages/AccountPage';
import { WishlistPage } from './pages/WishlistPage';
import { AboutPage, ContactPage, PolicyPage } from './pages/AboutContactLegalPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function ScrollToTopAndTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const titleMap: Record<string, string> = {
      '/': 'ATHLOTEX — Apparel, Supplements & Performance | Doha, Qatar',
      '/shop': 'Shop All | ATHLOTEX Qatar',
      '/apparel': 'Apparel Collection | ATHLOTEX Qatar',
      '/supplements': 'Sports Supplements | ATHLOTEX Qatar',
      '/new-arrivals': 'New Arrivals | ATHLOTEX Qatar',
      '/best-sellers': 'Best Sellers | ATHLOTEX Qatar',
      '/gym-collaboration': 'Gym Partnership & Community | ATHLOTEX Qatar',
      '/about': 'About ATHLOTEX | Doha, Qatar',
      '/contact': 'Contact Us | ATHLOTEX Doha',
      '/cart': 'Shopping Bag | ATHLOTEX',
      '/checkout': 'Checkout (QAR) | ATHLOTEX',
      '/order-confirmation': 'Order Confirmation | ATHLOTEX',
      '/track-order': 'Track Order | ATHLOTEX',
      '/account': 'Customer Account | ATHLOTEX',
      '/wishlist': 'Wishlist | ATHLOTEX',
      '/privacy-policy': 'Privacy Policy | ATHLOTEX',
      '/terms': 'Terms & Conditions | ATHLOTEX',
      '/shipping-returns': 'Shipping & Returns | ATHLOTEX Qatar',
      '/admin': 'Admin Dashboard | ATHLOTEX',
    };
    document.title = titleMap[pathname] || 'ATHLOTEX — Apparel, Supplements & Performance';
  }, [pathname]);
  return null;
}

const NotFoundPage: React.FC = () => (
  <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
    <p className="text-xs font-mono text-[#858B82]">404</p>
    <h1 className="font-display text-3xl font-extrabold text-[#111310] uppercase">Page Not Found</h1>
    <p className="text-sm text-[#858B82]">
      The ATHLOTEX page you requested could not be located.
    </p>
    <Link
      to="/"
      className="inline-block px-6 py-3 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] transition-colors text-xs font-display font-bold uppercase tracking-widest"
    >
      Return Home
    </Link>
  </div>
);

const StorefrontLayout: React.FC = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3EE] text-[#111310]">
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1"
        >
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<CatalogPage mode="all" />} />
            <Route path="/apparel" element={<CatalogPage mode="apparel" />} />
            <Route path="/supplements" element={<CatalogPage mode="supplements" />} />
            <Route path="/new-arrivals" element={<CatalogPage mode="new-arrivals" />} />
            <Route path="/best-sellers" element={<CatalogPage mode="best-sellers" />} />
            <Route path="/gym-collaboration" element={<GymCollaborationPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PolicyPage kind="privacy" />} />
            <Route path="/terms" element={<PolicyPage kind="terms" />} />
            <Route path="/shipping-returns" element={<PolicyPage kind="shipping" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <WhatsAppButton />
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <ScrollToTopAndTitle />
          <Routes>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/*" element={<StorefrontLayout />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
