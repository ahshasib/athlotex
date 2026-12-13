import React, { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../lib/api';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import type { PaginationMeta, Product } from '../types';

interface CatalogPageProps {
  mode: 'all' | 'apparel' | 'supplements' | 'new-arrivals' | 'best-sellers';
}

export const CatalogPage: React.FC<CatalogPageProps> = ({ mode }) => {
  const { lang, t, categories } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const selectedSize = searchParams.get('size') || '';
  const selectedColor = searchParams.get('color') || '';
  const selectedFlavor = searchParams.get('flavor') || '';
  const selectedCollection = searchParams.get('collection') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'featured';
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const currentLimit = Math.max(1, Number(searchParams.get('limit')) || 12);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const params = new URLSearchParams();
      if (mode === 'apparel' || mode === 'supplements') params.set('type', mode);
      if (mode === 'new-arrivals') params.set('isNew', 'true');
      if (mode === 'best-sellers') params.set('isBestSeller', 'true');
      if (selectedCategory) params.set('category', selectedCategory);
      if (searchQuery) params.set('search', searchQuery);
      if (selectedSize) params.set('size', selectedSize);
      if (selectedColor) params.set('color', selectedColor);
      if (selectedFlavor) params.set('flavor', selectedFlavor);
      if (selectedCollection) params.set('collection', selectedCollection);
      if (inStockOnly) params.set('inStock', 'true');
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);
      params.set('page', String(currentPage));
      params.set('limit', String(currentLimit));

      try {
        const res = await apiRequest<{ products: Product[]; pagination: PaginationMeta }>(
          `/api/products?${params.toString()}`
        );
        if (active) {
          setProducts(res.products);
          if (res.pagination) setPagination(res.pagination);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [
    mode,
    selectedCategory,
    searchQuery,
    selectedSize,
    selectedColor,
    selectedFlavor,
    selectedCollection,
    inStockOnly,
    maxPrice,
    sort,
    currentPage,
    currentLimit,
  ]);

  const relevantCategories = useMemo(() => {
    if (mode === 'apparel') return categories.filter((c) => c.parent_type === 'apparel');
    if (mode === 'supplements') return categories.filter((c) => c.parent_type === 'supplements');
    return categories;
  }, [categories, mode]);

  const activeCategoryObj = relevantCategories.find((c) => c.slug === selectedCategory);
  const isSupplementsDivision = mode === 'supplements';
  const isApparelDivision = mode === 'apparel';

  const pageTitle = activeCategoryObj
    ? lang === 'ar'
      ? activeCategoryObj.name_ar
      : activeCategoryObj.name_en
    : mode === 'apparel'
    ? t.home.apparelCategories
    : mode === 'supplements'
    ? t.home.supplementsCategories
    : mode === 'new-arrivals'
    ? t.nav.newArrivals
    : mode === 'best-sellers'
    ? t.nav.bestSellers
    : t.catalog.allProducts;

  const pageDesc = activeCategoryObj
    ? lang === 'ar'
      ? activeCategoryObj.description_ar
      : activeCategoryObj.description_en
    : mode === 'apparel'
    ? t.catalog.apparelDivisionSubtitle
    : mode === 'supplements'
    ? t.catalog.supplementsDivisionSubtitle
    : lang === 'ar'
    ? 'تشكيلة أثلوتيكس الكاملة من المكملات الغذائية والملابس الرياضية.'
    : 'Explore the complete ATHLOTEX Gym Supplements and Activewear collection.';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const setPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next);
  };

  const setLimit = (nextLimit: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('limit', String(nextLimit));
    next.delete('page');
    setSearchParams(next);
  };

  const resetAll = () => {
    setSearchParams({});
  };

  const apparelSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const collections = [
    'RYSE DROP 01',
    'Doha Lifestyle Edit',
    'Doha Signature Capsule',
    'Velocity Series',
    'Club Lifestyle',
    'Nutrition Lab',
    'Desert Hydration',
    'Daily Essentials',
  ];

  const hasActiveFilters = Boolean(
    selectedCategory ||
      searchQuery ||
      selectedSize ||
      selectedCollection ||
      inStockOnly ||
      maxPrice
  );

  return (
    <div className="bg-[#F4F3EE] min-h-[80vh] text-[#111310]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        {/* Architectural Carbon Black Division Banner */}
        <div className="bg-[#111310] text-[#F4F3EE] p-6 sm:p-10 mb-8 border border-[#111310]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#C7F36B]">
                {isSupplementsDivision
                  ? 'ATHLOTEX · NUTRITION LAB DIVISION'
                  : isApparelDivision
                  ? 'ATHLOTEX · ACTIVEWEAR ATELIER · 280 GSM'
                  : `ATHLOTEX · ${mode.replace('-', ' ').toUpperCase()}`}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight mt-2 text-[#F4F3EE]">
                {pageTitle}
              </h1>
              <p className="text-sm sm:text-base mt-2.5 max-w-2xl text-[#E9EAE4]/80 leading-relaxed">
                {pageDesc}
              </p>
            </div>
            <div className="text-xs font-mono uppercase tracking-[0.16em] text-[#C7F36B] tabular-nums shrink-0 border border-[#C7F36B]/30 px-3 py-1.5">
              {pagination.total} {t.catalog.resultsCount}
            </div>
          </div>

          {/* Category Quick Switcher Tabs */}
          {relevantCategories.length > 0 && (
            <div className="mt-6 pt-5 border-t border-white/15 flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => updateParam('category', '')}
                className={`px-3.5 py-2 text-[11px] font-display font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors ${
                  !selectedCategory
                    ? 'bg-[#C7F36B] text-[#111310]'
                    : 'bg-white/5 border border-white/15 text-[#F4F3EE] hover:border-[#C7F36B]'
                }`}
              >
                {t.catalog.allProducts}
              </button>
              {relevantCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => updateParam('category', cat.slug)}
                  className={`px-3.5 py-2 text-[11px] font-display font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors ${
                    selectedCategory === cat.slug
                      ? 'bg-[#C7F36B] text-[#111310]'
                      : 'bg-white/5 border border-white/15 text-[#F4F3EE] hover:border-[#C7F36B]'
                  }`}
                >
                  {lang === 'ar' ? cat.name_ar : cat.name_en}
                  {typeof cat.product_count === 'number' ? ` (${cat.product_count})` : ''}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Toolbar: Filter Toggle + Active Query + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#111310]/15">
          <div className="flex items-center flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={`px-4 py-2.5 border text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors ${
                filtersOpen
                  ? 'bg-[#111310] border-[#111310] text-[#C7F36B]'
                  : 'bg-white border-[#111310]/25 text-[#111310] hover:border-[#111310]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{t.catalog.filters}</span>
            </button>

            {searchQuery && (
              <span className="px-3 py-1.5 bg-[#E9EAE4] border border-[#111310]/15 text-xs font-mono text-[#111310]">
                “{searchQuery}”
              </span>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="px-3 py-2 text-xs font-mono uppercase tracking-wider text-[#111310] bg-[#C7F36B]/50 hover:bg-[#C7F36B] font-bold inline-flex items-center gap-1 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.catalog.clearFilters}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="text-xs font-mono uppercase text-[#858B82]">
              {t.catalog.sortBy}:
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-3.5 py-2 border border-[#111310]/25 bg-white text-[#111310] text-xs font-semibold focus:outline-none focus:border-[#111310]"
            >
              <option value="featured">{t.catalog.featured}</option>
              <option value="newest">{t.catalog.newest}</option>
              <option value="best-selling">{t.catalog.bestSelling}</option>
              <option value="price-asc">{t.catalog.priceLowHigh}</option>
              <option value="price-desc">{t.catalog.priceHighLow}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Filter Panel */}
          {filtersOpen && (
            <aside className="lg:col-span-3 bg-[#E9EAE4] border border-[#111310]/15 p-6 space-y-6 text-[#111310]">
              <div>
                <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] mb-3">
                  {t.catalog.availability}
                </h3>
                <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
                    className="accent-[#111310]"
                  />
                  <span>{t.catalog.inStockOnly}</span>
                </label>
              </div>

              {mode !== 'supplements' && (
                <div>
                  <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] mb-3">
                    {t.catalog.size}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {apparelSizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => updateParam('size', selectedSize === sz ? '' : sz)}
                        className={`py-2 text-xs font-mono font-bold border transition-colors ${
                          selectedSize === sz
                            ? 'bg-[#C7F36B] text-[#111310] border-[#111310]'
                            : 'bg-white text-[#111310] border-[#111310]/20 hover:border-[#111310]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] mb-3">
                  {t.catalog.collection}
                </h3>
                <select
                  value={selectedCollection}
                  onChange={(e) => updateParam('collection', e.target.value)}
                  className="w-full px-3 py-2.5 text-xs border border-[#111310]/20 bg-white text-[#111310] focus:outline-none focus:border-[#111310]"
                >
                  <option value="">{t.catalog.allProducts}</option>
                  {collections.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] mb-3">
                  {t.catalog.priceRange}
                </h3>
                <select
                  value={maxPrice}
                  onChange={(e) => updateParam('maxPrice', e.target.value)}
                  className="w-full px-3 py-2.5 text-xs border border-[#111310]/20 bg-white text-[#111310] focus:outline-none focus:border-[#111310]"
                >
                  <option value="">{t.catalog.allProducts}</option>
                  <option value="150">≤ QAR 150</option>
                  <option value="250">≤ QAR 250</option>
                  <option value="350">≤ QAR 350</option>
                </select>
              </div>
            </aside>
          )}

          {/* Product Grid */}
          <div className={filtersOpen ? 'lg:col-span-9' : 'lg:col-span-12'}>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div key={n} className="aspect-[4/5] bg-[#E9EAE4] animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-[#E9EAE4] border border-[#111310]/15 p-14 text-center text-[#111310]">
                <p className="font-display text-lg font-bold uppercase">{t.catalog.noResults}</p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-5 px-7 py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
                >
                  {t.catalog.resetFilters}
                </button>
              </div>
            ) : (
              <>
                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 ${
                    filtersOpen ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
                  } gap-6`}
                >
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                <Pagination
                  pagination={pagination}
                  onPageChange={setPage}
                  onLimitChange={setLimit}
                  limitOptions={[12, 24, 36]}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
