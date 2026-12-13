import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { apiRequest, formatQar } from '../../lib/api';
import type { Category, PaginationMeta, Product } from '../../types';

interface AdminProductsTabProps {
  categories: Category[];
  onRefreshStorefront: () => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}

export const AdminProductsTab: React.FC<AdminProductsTabProps> = ({
  categories,
  onRefreshStorefront,
  showToast,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'apparel' | 'supplements'>('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
      });
      if (search.trim()) params.set('search', search.trim());
      if (typeFilter !== 'all') params.set('type', typeFilter);

      const res = await apiRequest<{ products: Product[]; pagination: PaginationMeta }>(
        `/api/admin/products?${params.toString()}`
      );
      setProducts(res.products);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load products', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, showToast]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openNew = () => {
    setEditing({
      type: 'apparel',
      categorySlug: categories[0]?.slug || 't-shirts',
      nameEn: '',
      nameAr: '',
      descriptionEn: '',
      descriptionAr: '',
      sku: `ATX-${Date.now().toString().slice(-5)}`,
      priceQar: 189,
      originalPriceQar: null,
      stock: 25,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [{ nameEn: 'Carbon Black', nameAr: 'أسود كربوني', hex: '#111310' }],
      flavors: [],
      images: [],
      videoUrl: '',
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: false,
      isActive: true,
      collectionName: 'RYSE DROP 01',
      brand: 'ATHLOTEX',
      weightLabel: '',
      servingSize: '',
      servingsPerContainer: '',
      ingredientsEn: '',
      ingredientsAr: '',
      nutritionFacts: [],
      usageInstructionsEn: '',
      usageInstructionsAr: '',
      warningsEn: '',
      warningsAr: '',
      specifications: [],
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingMedia(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', `${editing.nameEn || 'Product'} ${target}`);
      const res = await apiRequest<{ asset: { url: string } }>('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      if (target === 'image') {
        setEditing({ ...editing, images: [...(editing.images || []), res.asset.url] });
      } else {
        setEditing({ ...editing, videoUrl: res.asset.url });
      }
      showToast('Media added.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploadingMedia(false);
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    if (!editing?.images) return;
    const next = [...editing.images];
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= next.length) return;
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    setEditing({ ...editing, images: next });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/products/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing),
        });
        showToast('Product updated.');
      } else {
        await apiRequest('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(editing),
        });
        showToast('Product created.');
      }
      setEditing(null);
      await Promise.all([loadProducts(), onRefreshStorefront()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted.');
      await Promise.all([loadProducts(), onRefreshStorefront()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-6 text-[#111310]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2.5 text-xs bg-white border border-[#111310]/20 w-64 focus:outline-none focus:border-[#111310]"
          />
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'all' | 'apparel' | 'supplements');
              setPage(1);
            }}
            className="px-3 py-2.5 text-xs bg-white border border-[#111310]/20"
          >
            <option value="all">All Divisions</option>
            <option value="apparel">Activewear</option>
            <option value="supplements">Gym Supplements</option>
          </select>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="px-5 py-2.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="bg-white border border-[#111310]/15 overflow-x-auto">
        <table className="w-full text-xs text-start tabular-nums">
          <thead className="bg-[#E9EAE4] border-b border-[#111310]/15 text-[#111310] font-mono uppercase">
            <tr>
              <th className="p-3.5 text-start">SKU</th>
              <th className="p-3.5 text-start">Product</th>
              <th className="p-3.5 text-start">Division</th>
              <th className="p-3.5 text-end">Price</th>
              <th className="p-3.5 text-end">Stock</th>
              <th className="p-3.5 text-start">Status</th>
              <th className="p-3.5 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111310]/10">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[#858B82]">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-[#858B82]">
                  No products found matching your search.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4F3EE]">
                  <td className="p-3.5 font-mono text-[#858B82]">{p.sku}</td>
                  <td className="p-3.5">
                    <p className="font-semibold text-[#111310]">{p.nameEn}</p>
                    <p className="text-[#858B82]">{p.nameAr}</p>
                  </td>
                  <td className="p-3.5 uppercase font-mono text-[#111310]/80">
                    {p.type} · {p.categorySlug}
                  </td>
                  <td className="p-3.5 text-end font-bold">{formatQar(p.priceQar)}</td>
                  <td className="p-3.5 text-end font-bold">
                    <span
                      className={
                        p.stock <= 0
                          ? 'px-2 py-0.5 bg-[#111310] text-[#F4F3EE]'
                          : p.stock <= 10
                          ? 'px-2 py-0.5 bg-[#C7F36B] text-[#111310]'
                          : ''
                      }
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {p.isActive ? 'Active' : 'Inactive'}
                    {p.isNewArrival ? ' · New' : ''}
                    {p.isBestSeller ? ' · Best' : ''}
                  </td>
                  <td className="p-3.5 text-end">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        className="p-1.5 border border-[#111310]/15 hover:bg-[#C7F36B] transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 border border-[#111310]/15 hover:bg-[#111310] hover:text-[#F4F3EE] transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination pagination={pagination} onPageChange={(next) => setPage(next)} />

      {/* Product Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-[#111310]/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-[#F4F3EE] border border-[#111310] w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-[#111310]/15 pb-4">
              <h3 className="font-display text-lg font-extrabold uppercase text-[#111310]">
                {editing.id ? `Edit Product (${editing.sku})` : 'Create New Product'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">SKU *</label>
                <input
                  type="text"
                  required
                  value={editing.sku || ''}
                  onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Type *</label>
                <select
                  value={editing.type || 'apparel'}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      type: e.target.value === 'supplements' ? 'supplements' : 'apparel',
                    })
                  }
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
                >
                  <option value="apparel">Activewear</option>
                  <option value="supplements">Gym Supplements</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Category *</label>
                <select
                  value={editing.categorySlug || ''}
                  onChange={(e) => setEditing({ ...editing, categorySlug: e.target.value })}
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
                >
                  {categories
                    .filter((c) => c.parent_type === (editing.type || 'apparel'))
                    .map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name_en} ({c.name_ar})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Product Name (English) *</label>
                <input
                  type="text"
                  required
                  value={editing.nameEn || ''}
                  onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })}
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Product Name (Arabic) *</label>
                <input
                  type="text"
                  dir="rtl"
                  required
                  value={editing.nameAr || ''}
                  onChange={(e) => setEditing({ ...editing, nameAr: e.target.value })}
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Description (English)</label>
                <textarea
                  rows={3}
                  value={editing.descriptionEn || ''}
                  onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Description (Arabic)</label>
                <textarea
                  rows={3}
                  dir="rtl"
                  value={editing.descriptionAr || ''}
                  onChange={(e) => setEditing({ ...editing, descriptionAr: e.target.value })}
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Price (QAR) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={editing.priceQar ?? 0}
                  onChange={(e) => setEditing({ ...editing, priceQar: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Original Price (QAR)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.originalPriceQar ?? ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      originalPriceQar: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Stock *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={editing.stock ?? 0}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Sizes (comma separated)</label>
                <input
                  type="text"
                  value={(editing.sizes || []).join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      sizes: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 border border-[#111310]/20 bg-white"
                />
              </div>
            </div>

            {editing.type === 'supplements' && (
              <div className="p-4 bg-[#E9EAE4] border border-[#111310]/15 space-y-3 text-xs">
                <p className="font-mono font-bold uppercase tracking-wider">
                  Sports Nutrition Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Weight (e.g. 2.2 kg)"
                    value={editing.weightLabel || ''}
                    onChange={(e) => setEditing({ ...editing, weightLabel: e.target.value })}
                    className="px-3 py-2 border border-[#111310]/20 bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Serving Size (e.g. 30 g)"
                    value={editing.servingSize || ''}
                    onChange={(e) => setEditing({ ...editing, servingSize: e.target.value })}
                    className="px-3 py-2 border border-[#111310]/20 bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Servings per Container"
                    value={editing.servingsPerContainer || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, servingsPerContainer: e.target.value })
                    }
                    className="px-3 py-2 border border-[#111310]/20 bg-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Ingredients (EN)"
                    value={editing.ingredientsEn || ''}
                    onChange={(e) => setEditing({ ...editing, ingredientsEn: e.target.value })}
                    className="px-3 py-2 border border-[#111310]/20 bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Usage Instructions (EN)"
                    value={editing.usageInstructionsEn || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, usageInstructionsEn: e.target.value })
                    }
                    className="px-3 py-2 border border-[#111310]/20 bg-white"
                  />
                </div>
              </div>
            )}

            {/* Product Images Upload + Reordering */}
            <div className="space-y-3 text-xs border-t border-[#111310]/15 pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold uppercase tracking-wider">
                  Product Photography & Video
                </span>
                <div className="flex items-center gap-2">
                  <label className="px-3 py-1.5 border border-[#111310]/20 bg-white cursor-pointer inline-flex items-center gap-1.5 hover:bg-[#C7F36B]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingMedia ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'image')}
                    />
                  </label>
                  <label className="px-3 py-1.5 border border-[#111310]/20 bg-white cursor-pointer inline-flex items-center gap-1.5 hover:bg-[#C7F36B]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Video</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'video')}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                {(editing.images || []).map((url, idx) => (
                  <div
                    key={url + idx}
                    className="flex items-center gap-2 border border-[#111310]/15 bg-white p-2"
                  >
                    <img src={url} alt="" className="w-10 h-10 object-cover bg-[#E9EAE4]" />
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => {
                        const next = [...(editing.images || [])];
                        next[idx] = e.target.value;
                        setEditing({ ...editing, images: next });
                      }}
                      className="flex-1 px-2 py-1 border border-[#111310]/15 font-mono"
                    />
                    <button type="button" onClick={() => moveImage(idx, -1)} className="p-1">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => moveImage(idx, 1)} className="p-1">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          images: (editing.images || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 text-[#111310] hover:bg-[#111310] hover:text-[#F4F3EE]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <input
                type="text"
                placeholder="Product Video URL (optional)"
                value={editing.videoUrl || ''}
                onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                className="w-full px-3 py-2 border border-[#111310]/20 bg-white font-mono"
              />
            </div>

            <div className="flex flex-wrap gap-5 text-xs pt-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isNewArrival)}
                  onChange={(e) => setEditing({ ...editing, isNewArrival: e.target.checked })}
                  className="accent-[#111310]"
                />
                <span>New Arrival</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isBestSeller)}
                  onChange={(e) => setEditing({ ...editing, isBestSeller: e.target.checked })}
                  className="accent-[#111310]"
                />
                <span>Best Seller</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isFeatured)}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  className="accent-[#111310]"
                />
                <span>Featured</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.isActive !== false}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="accent-[#111310]"
                />
                <span>Active on Storefront</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#111310]/15">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-5 py-2.5 border border-[#111310]/20 bg-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] text-xs font-display font-bold uppercase tracking-wider transition-colors"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
