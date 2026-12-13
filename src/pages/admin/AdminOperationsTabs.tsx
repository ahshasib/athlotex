import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { apiRequest, formatQar } from '../../lib/api';
import type { Category, PaginationMeta } from '../../types';

export const AdminCategoriesTab: React.FC<{
  categories: Category[];
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}> = ({ categories, onRefresh, showToast }) => {
  const [form, setForm] = useState({
    parentType: 'apparel',
    nameEn: '',
    nameAr: '',
    descriptionEn: '',
    descriptionAr: '',
    sortOrder: 0,
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/categories', { method: 'POST', body: JSON.stringify(form) });
      setForm({
        parentType: 'apparel',
        nameEn: '',
        nameAr: '',
        descriptionEn: '',
        descriptionAr: '',
        sortOrder: 0,
      });
      showToast('Category added.');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create category', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });
    showToast('Category deleted.');
    await onRefresh();
  };

  return (
    <div className="space-y-6 text-[#111310]">
      <form
        onSubmit={handleAdd}
        className="bg-white border border-[#111310]/15 p-6 grid grid-cols-1 sm:grid-cols-6 gap-3 text-xs items-end"
      >
        <div>
          <label className="block font-semibold mb-1">Division</label>
          <select
            value={form.parentType}
            onChange={(e) => setForm({ ...form, parentType: e.target.value })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          >
            <option value="apparel">Activewear</option>
            <option value="supplements">Gym Supplements</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Name (EN) *</label>
          <input
            type="text"
            required
            value={form.nameEn}
            onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Name (AR) *</label>
          <input
            type="text"
            dir="rtl"
            required
            value={form.nameAr}
            onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block font-semibold mb-1">Description (EN)</label>
          <input
            type="text"
            value={form.descriptionEn}
            onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] font-display font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </form>

      <div className="bg-white border border-[#111310]/15 overflow-x-auto">
        <table className="w-full text-xs text-start">
          <thead className="bg-[#E9EAE4] border-b border-[#111310]/15 text-[#111310] font-mono uppercase">
            <tr>
              <th className="p-3.5 text-start">Division</th>
              <th className="p-3.5 text-start">Slug</th>
              <th className="p-3.5 text-start">English Name</th>
              <th className="p-3.5 text-start">Arabic Name</th>
              <th className="p-3.5 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111310]/10">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-[#F4F3EE]">
                <td className="p-3.5 uppercase font-mono text-[#858B82]">{c.parent_type}</td>
                <td className="p-3.5 font-mono">{c.slug}</td>
                <td className="p-3.5 font-semibold">{c.name_en}</td>
                <td className="p-3.5">{c.name_ar}</td>
                <td className="p-3.5 text-end">
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="p-1.5 border border-[#111310]/15 hover:bg-[#111310] hover:text-[#F4F3EE] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface InventoryProductRow {
  id: number;
  sku: string;
  name_en: string;
  type: string;
  stock: number;
  price_qar: number;
}

interface InventoryLogRow {
  id: number;
  sku: string;
  product_name: string;
  change_delta: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  created_at: string;
}

export const AdminInventoryTab: React.FC<{
  onRefreshAnalytics: () => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}> = ({ onRefreshAnalytics, showToast }) => {
  const [products, setProducts] = useState<InventoryProductRow[]>([]);
  const [logs, setLogs] = useState<InventoryLogRow[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adjustMap, setAdjustMap] = useState<Record<number, number>>({});
  const [reasonMap, setReasonMap] = useState<Record<number, string>>({});

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '15',
      });
      if (search.trim()) params.set('search', search.trim());

      const res = await apiRequest<{
        products: InventoryProductRow[];
        pagination: PaginationMeta;
        logs: InventoryLogRow[];
      }>(`/api/admin/inventory?${params.toString()}`);

      setProducts(res.products);
      setLogs(res.logs);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load inventory', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, showToast]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const adjustStock = async (productId: number, currentStock: number) => {
    const newStock = adjustMap[productId] ?? currentStock;
    try {
      await apiRequest('/api/admin/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({
          productId,
          newStock,
          reason: reasonMap[productId] || 'Admin Stock Adjustment',
        }),
      });
      showToast('Inventory updated.');
      await Promise.all([loadInventory(), onRefreshAnalytics()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  return (
    <div className="space-y-8 text-[#111310]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <input
          type="search"
          placeholder="Search inventory by SKU or product name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="px-4 py-2 text-xs bg-white border border-[#111310]/20 w-72 focus:outline-none focus:border-[#111310]"
        />
      </div>

      <div className="bg-white border border-[#111310]/15 overflow-x-auto">
        <table className="w-full text-xs text-start tabular-nums">
          <thead className="bg-[#E9EAE4] border-b border-[#111310]/15 text-[#111310] font-mono uppercase">
            <tr>
              <th className="p-3.5 text-start">SKU</th>
              <th className="p-3.5 text-start">Product</th>
              <th className="p-3.5 text-start">Status</th>
              <th className="p-3.5 text-end">Current Stock</th>
              <th className="p-3.5 text-start">Adjust New Stock & Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111310]/10">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#858B82]">
                  Loading inventory...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#858B82]">
                  No inventory records found.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4F3EE]">
                  <td className="p-3.5 font-mono text-[#858B82]">{p.sku}</td>
                  <td className="p-3.5 font-semibold">{p.name_en}</td>
                  <td className="p-3.5">
                    {p.stock <= 0 ? (
                      <span className="px-2 py-0.5 bg-[#111310] text-[#F4F3EE] font-mono font-bold">
                        Out of Stock
                      </span>
                    ) : p.stock <= 10 ? (
                      <span className="px-2 py-0.5 bg-[#C7F36B] text-[#111310] font-mono font-bold">
                        Low Stock
                      </span>
                    ) : (
                      <span className="text-[#111310] font-mono">Healthy</span>
                    )}
                  </td>
                  <td className="p-3.5 text-end font-bold">{p.stock}</td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={adjustMap[p.id] ?? p.stock}
                        onChange={(e) =>
                          setAdjustMap({ ...adjustMap, [p.id]: Number(e.target.value) })
                        }
                        className="w-20 px-2 py-1 border border-[#111310]/20 bg-[#F4F3EE]"
                      />
                      <input
                        type="text"
                        placeholder="Reason (e.g. Restock)"
                        value={reasonMap[p.id] ?? ''}
                        onChange={(e) =>
                          setReasonMap({ ...reasonMap, [p.id]: e.target.value })
                        }
                        className="w-40 px-2 py-1 border border-[#111310]/20 bg-[#F4F3EE]"
                      />
                      <button
                        type="button"
                        onClick={() => adjustStock(p.id, p.stock)}
                        className="px-3 py-1 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] font-semibold transition-colors"
                      >
                        Save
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

      <div className="bg-white border border-[#111310]/15 p-6">
        <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-4">
          Stock Movement Ledger
        </h3>
        <div className="divide-y divide-[#111310]/10 text-xs tabular-nums">
          {logs.length === 0 ? (
            <p className="text-[#858B82]">No stock adjustments logged yet.</p>
          ) : (
            logs.map((l) => (
              <div key={l.id} className="py-2.5 flex flex-wrap justify-between gap-2">
                <span>
                  <strong className="font-mono">{l.sku}</strong> — {l.product_name} ({l.reason})
                </span>
                <span>
                  {l.previous_stock} → <strong>{l.new_stock}</strong> (
                  {l.change_delta >= 0 ? `+${l.change_delta}` : l.change_delta}) ·{' '}
                  {l.created_at}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface AdminCustomerRow {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  whatsapp: string;
  created_at: string;
  order_count: number;
  total_spent_qar: number;
}

export const AdminCustomersTab: React.FC = () => {
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
      });
      if (search.trim()) params.set('search', search.trim());

      const res = await apiRequest<{
        customers: AdminCustomerRow[];
        pagination: PaginationMeta;
      }>(`/api/admin/customers?${params.toString()}`);

      setCustomers(res.customers);
      if (res.pagination) setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  return (
    <div className="space-y-5 text-[#111310]">
      <input
        type="search"
        placeholder="Search customers by name, email, or phone..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="px-4 py-2 text-xs bg-white border border-[#111310]/20 w-72 focus:outline-none focus:border-[#111310]"
      />
      <div className="bg-white border border-[#111310]/15 overflow-x-auto">
        <table className="w-full text-xs text-start tabular-nums">
          <thead className="bg-[#E9EAE4] border-b border-[#111310]/15 text-[#111310] font-mono uppercase">
            <tr>
              <th className="p-3.5 text-start">Customer</th>
              <th className="p-3.5 text-start">Phone / WhatsApp</th>
              <th className="p-3.5 text-end">Orders</th>
              <th className="p-3.5 text-end">Total Spent</th>
              <th className="p-3.5 text-start">Registered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111310]/10">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#858B82]">
                  Loading customers...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-10 text-center text-[#858B82]">
                  No registered customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#F4F3EE]">
                  <td className="p-3.5">
                    <p className="font-semibold text-[#111310]">{c.full_name}</p>
                    <p className="text-[#858B82]">{c.email}</p>
                  </td>
                  <td className="p-3.5 font-mono" dir="ltr">
                    {c.phone || c.whatsapp || '-'}
                  </td>
                  <td className="p-3.5 text-end font-bold">{c.order_count}</td>
                  <td className="p-3.5 text-end font-bold">{formatQar(c.total_spent_qar)}</td>
                  <td className="p-3.5 text-[#858B82] font-mono">{c.created_at}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination pagination={pagination} onPageChange={(next) => setPage(next)} />
    </div>
  );
};

export const AdminCouponsTab: React.FC<{
  coupons: Array<{
    id: number;
    code: string;
    discount_type: 'percentage' | 'fixed';
    discount_value: number;
    min_order_qar: number;
    expires_at: string | null;
    usage_limit: number;
    used_count: number;
    is_active: number;
  }>;
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}> = ({ coupons, onRefresh, showToast }) => {
  const [form, setForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: 15,
    minOrderQar: 200,
    expiresAt: '2027-12-31',
    usageLimit: 500,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/coupons', { method: 'POST', body: JSON.stringify(form) });
      setForm({ ...form, code: '' });
      showToast('Coupon created.');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create coupon', 'error');
    }
  };

  return (
    <div className="space-y-6 text-[#111310]">
      <form
        onSubmit={handleCreate}
        className="bg-white border border-[#111310]/15 p-6 grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs items-end"
      >
        <div>
          <label className="block font-semibold mb-1">Code *</label>
          <input
            type="text"
            required
            placeholder="QATAR20"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE] font-mono uppercase"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Type</label>
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (QAR)</option>
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">Value</label>
          <input
            type="number"
            required
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Min Order (QAR)</label>
          <input
            type="number"
            value={form.minOrderQar}
            onChange={(e) => setForm({ ...form, minOrderQar: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Expires</label>
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            className="w-full px-3 py-2 border border-[#111310]/20 bg-[#F4F3EE]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] font-display font-bold uppercase tracking-wider transition-colors"
        >
          Create Coupon
        </button>
      </form>

      <div className="bg-white border border-[#111310]/15 overflow-x-auto">
        <table className="w-full text-xs text-start tabular-nums">
          <thead className="bg-[#E9EAE4] border-b border-[#111310]/15 text-[#111310] font-mono uppercase">
            <tr>
              <th className="p-3.5 text-start">Code</th>
              <th className="p-3.5 text-start">Discount</th>
              <th className="p-3.5 text-end">Min Order</th>
              <th className="p-3.5 text-end">Used / Limit</th>
              <th className="p-3.5 text-start">Status</th>
              <th className="p-3.5 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111310]/10">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-[#F4F3EE]">
                <td className="p-3.5 font-mono font-bold">{c.code}</td>
                <td className="p-3.5">
                  {c.discount_type === 'percentage'
                    ? `${c.discount_value}%`
                    : formatQar(c.discount_value)}
                </td>
                <td className="p-3.5 text-end">{formatQar(c.min_order_qar)}</td>
                <td className="p-3.5 text-end">
                  {c.used_count} / {c.usage_limit}
                </td>
                <td className="p-3.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/coupons/${c.id}`, {
                        method: 'PUT',
                        body: JSON.stringify({ isActive: !c.is_active }),
                      });
                      await onRefresh();
                    }}
                    className={`px-2 py-0.5 border text-[11px] font-mono font-bold ${
                      c.is_active
                        ? 'bg-[#C7F36B] border-[#111310] text-[#111310]'
                        : 'border-[#111310]/20 text-[#858B82]'
                    }`}
                  >
                    {c.is_active ? 'Active' : 'Paused'}
                  </button>
                </td>
                <td className="p-3.5 text-end">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/api/admin/coupons/${c.id}`, { method: 'DELETE' });
                      await onRefresh();
                    }}
                    className="p-1.5 border border-[#111310]/15 hover:bg-[#111310] hover:text-[#F4F3EE] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
