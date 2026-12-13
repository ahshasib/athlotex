import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { getTranslations } from '../lib/i18n';
import type {
  CartItem,
  Category,
  Customer,
  HomepageContent,
  Language,
  Product,
  WebsiteSettings,
} from '../types';

interface ToastState {
  id: number;
  message: string;
  productName?: string;
  type: 'info' | 'error';
}

interface FlyingThumbState {
  id: number;
  imageUrl: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export interface AddToCartOptions {
  quantity?: number;
  size?: string;
  color?: string;
  flavor?: string;
  sourceRect?: { left: number; top: number; width: number; height: number } | null;
  openDrawer?: boolean;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: ReturnType<typeof getTranslations>;
  homepage: HomepageContent | null;
  settings: WebsiteSettings | null;
  categories: Category[];
  refreshStorefront: () => Promise<void>;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartTargetRef: React.RefObject<HTMLButtonElement | null>;
  cartPulseKey: number;
  addToCart: (product: Product, options: AddToCartOptions) => void;
  removeFromCart: (key: string) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  updateCartVariant: (
    key: string,
    updates: { size?: string; color?: string; flavor?: string }
  ) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalQar: number;
  wishlistIds: number[];
  toggleWishlist: (productId: number) => Promise<void>;
  customer: Customer | null;
  refreshCustomer: () => Promise<void>;
  recentlyViewed: Product[];
  recordRecentlyViewed: (product: Product) => void;
  quickViewProduct: Product | null;
  openQuickView: (product: Product | null) => void;
  showToast: (message: string, type?: 'info' | 'error', productName?: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LANG_KEY = 'athlotex_lang';
const CART_KEY = 'athlotex_cart_v1';
const WISHLIST_KEY = 'athlotex_wishlist_v1';
const RECENT_KEY = 'athlotex_recent_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  });

  const [homepage, setHomepage] = useState<HomepageContent | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [flyingThumb, setFlyingThumb] = useState<FlyingThumbState | null>(null);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const cartTargetRef = useRef<HTMLButtonElement | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      return raw ? (JSON.parse(raw) as Product[]) : [];
    } catch {
      return [];
    }
  });

  const showToast = useCallback(
    (message: string, type: 'info' | 'error' = 'info', productName?: string) => {
      const id = Date.now();
      setToast({ id, message, productName, type });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3400);
    },
    []
  );

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    localStorage.setItem(LANG_KEY, nextLang);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const refreshStorefront = useCallback(async () => {
    try {
      const data = await apiRequest<{
        homepage: HomepageContent;
        settings: WebsiteSettings;
        categories: Category[];
      }>('/api/storefront');
      setHomepage(data.homepage);
      setSettings(data.settings);
      setCategories(data.categories);
    } catch {
      // fallback silently
    }
  }, []);

  const refreshCustomer = useCallback(async () => {
    try {
      const data = await apiRequest<{ customer: Customer | null }>('/api/auth/me');
      setCustomer(data.customer);
      if (data.customer) {
        const wl = await apiRequest<{ products: Product[] }>('/api/customer/wishlist?limit=all');
        if (wl.products.length > 0) {
          setWishlistIds(wl.products.map((p) => p.id));
        }
      }
    } catch {
      setCustomer(null);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
    refreshCustomer();
  }, [refreshStorefront, refreshCustomer]);

  const addToCart = useCallback(
    (product: Product, options: AddToCartOptions) => {
      const qty = Math.max(1, options.quantity || 1);
      const selectedSize = options.size ?? (product.sizes[0] || '');
      const selectedColor =
        options.color ?? (product.colors[0] ? product.colors[0].nameEn : '');
      const selectedFlavor =
        options.flavor ?? (product.flavors[0] ? product.flavors[0].nameEn : '');
      const key = `${product.id}__${selectedSize}__${selectedColor}__${selectedFlavor}`;

      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(product.stock || 50, updated[existingIndex].quantity + qty),
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            sku: product.sku,
            type: product.type,
            nameEn: product.nameEn,
            nameAr: product.nameAr,
            priceQar: product.priceQar,
            imageUrl: product.images[0] || '',
            quantity: qty,
            selectedSize,
            selectedColor,
            selectedFlavor,
            availableSizes: product.sizes,
            availableColors: product.colors,
            availableFlavors: product.flavors,
            stock: product.stock,
          },
        ];
      });

      const targetRect = cartTargetRef.current?.getBoundingClientRect();
      if (targetRect && product.images[0]) {
        const startRect = options.sourceRect;
        const startX = startRect
          ? startRect.left + startRect.width / 2 - 22
          : window.innerWidth / 2 - 22;
        const startY = startRect
          ? startRect.top + startRect.height / 2 - 22
          : window.innerHeight / 2 - 22;
        const endX = targetRect.left + targetRect.width / 2 - 14;
        const endY = targetRect.top + targetRect.height / 2 - 14;
        const flyId = Date.now();
        setFlyingThumb({
          id: flyId,
          imageUrl: product.images[0],
          startX,
          startY,
          endX,
          endY,
        });
        setTimeout(() => {
          setFlyingThumb((prev) => (prev?.id === flyId ? null : prev));
        }, 650);
      }

      setCartPulseKey((k) => k + 1);
      if (options.openDrawer) {
        setIsCartOpen(true);
      }

      const displayName = lang === 'ar' ? product.nameAr : product.nameEn;
      showToast(getTranslations(lang).product.addedToast, 'info', displayName);
    },
    [lang, showToast]
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(item.stock || 50, quantity) }
          : item
      )
    );
  }, []);

  const updateCartVariant = useCallback(
    (key: string, updates: { size?: string; color?: string; flavor?: string }) => {
      setCart((prev) =>
        prev.map((item) => {
          if (item.key !== key) return item;
          const nextSize = updates.size ?? item.selectedSize;
          const nextColor = updates.color ?? item.selectedColor;
          const nextFlavor = updates.flavor ?? item.selectedFlavor;
          return {
            ...item,
            key: `${item.productId}__${nextSize}__${nextColor}__${nextFlavor}`,
            selectedSize: nextSize,
            selectedColor: nextColor,
            selectedFlavor: nextFlavor,
          };
        })
      );
    },
    []
  );

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    async (productId: number) => {
      setWishlistIds((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      if (customer) {
        try {
          await apiRequest(`/api/customer/wishlist/${productId}`, {
            method: 'POST',
          });
        } catch {
          // ignore
        }
      }
    },
    [customer]
  );

  const recordRecentlyViewed = useCallback((product: Product) => {
    setRecentlyViewed((prev) => {
      const next = [product, ...prev.filter((p) => p.id !== product.id)].slice(0, 6);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const openQuickView = useCallback((product: Product | null) => {
    setQuickViewProduct(product);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalQar = cart.reduce((sum, item) => sum + item.priceQar * item.quantity, 0);
  const t = getTranslations(lang);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        homepage,
        settings,
        categories,
        refreshStorefront,
        cart,
        isCartOpen,
        setIsCartOpen,
        cartTargetRef,
        cartPulseKey,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        updateCartVariant,
        clearCart,
        cartCount,
        cartSubtotalQar,
        wishlistIds,
        toggleWishlist,
        customer,
        refreshCustomer,
        recentlyViewed,
        recordRecentlyViewed,
        quickViewProduct,
        openQuickView,
        showToast,
      }}
    >
      {children}

      {/* Flying Thumbnail to Navbar Bag Animation */}
      <AnimatePresence>
        {flyingThumb && (
          <motion.div
            key={flyingThumb.id}
            initial={{
              position: 'fixed',
              left: flyingThumb.startX,
              top: flyingThumb.startY,
              width: 48,
              height: 48,
              opacity: 0.95,
              scale: 1,
              zIndex: 80,
              pointerEvents: 'none',
            }}
            animate={{
              left: flyingThumb.endX,
              top: flyingThumb.endY,
              width: 24,
              height: 24,
              opacity: 0.2,
              scale: 0.4,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border border-[#111310] bg-[#F4F3EE] shadow-xl"
          >
            <img
              src={flyingThumb.imageUrl}
              alt=""
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editorial Toast Notification — Carbon Black & Electric Lime */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
            role="status"
            className={`fixed bottom-6 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-[75] px-5 py-3.5 text-xs font-medium tracking-wide shadow-2xl border flex items-center gap-3 max-w-[92vw] ${
              toast.type === 'error'
                ? 'bg-[#7F1D1D] text-[#F4F3EE] border-[#991B1B]'
                : 'bg-[#111310] text-[#F4F3EE] border-[#C7F36B]/40'
            }`}
          >
            {toast.type === 'info' && (
              <span className="w-5 h-5 bg-[#C7F36B] text-[#111310] flex items-center justify-center shrink-0">
                <Check className="w-3 h-3" strokeWidth={2.5} />
              </span>
            )}
            <div className="min-w-0">
              <p className="font-mono uppercase tracking-[0.14em] text-[11px] font-semibold">
                {toast.message}
              </p>
              {toast.productName && (
                <p className="text-[11px] text-[#E9EAE4]/80 truncate max-w-[260px] mt-0.5">
                  {toast.productName}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
