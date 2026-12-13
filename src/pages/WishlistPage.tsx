import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../lib/api';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import type { PaginationMeta, Product } from '../types';

export const WishlistPage: React.FC = () => {
  const { lang, t, wishlistIds } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const limit = 12;

  useEffect(() => {
    apiRequest<{ products: Product[] }>('/api/products?limit=all')
      .then((res) => {
        setProducts(res.products.filter((p) => wishlistIds.includes(p.id)));
      })
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  const total = products.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const paged = products.slice((safePage - 1) * limit, safePage * limit);
  const pagination: PaginationMeta = { page: safePage, limit, total, totalPages };

  return (
    <div className="bg-[#F4F3EE] min-h-[75vh] text-[#111310]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="mb-8 pb-5 border-b border-[#111310]/15 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#858B82]">
              ATHLOTEX · SAVED RELEASES
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-[#111310] mt-1">
              {t.nav.wishlist} ({products.length})
            </h1>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[4/5] bg-[#E9EAE4] animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-[#E9EAE4] border border-[#111310]/15 p-14 text-center">
            <p className="font-display text-base font-bold uppercase text-[#111310]">
              {lang === 'ar'
                ? 'قائمة المفضلة فارغة حالياً.'
                : 'Your wishlist is currently empty.'}
            </p>
            <Link
              to="/shop"
              className="mt-5 inline-block px-7 py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
            >
              {t.cart.continueShopping}
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {paged.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <Pagination
              pagination={pagination}
              onPageChange={(nextPage) =>
                setSearchParams(nextPage > 1 ? { page: String(nextPage) } : {})
              }
            />
          </>
        )}
      </div>
    </div>
  );
};
