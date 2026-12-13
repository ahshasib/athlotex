import React, { useCallback, useEffect, useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { Pagination } from '../../components/Pagination';
import { apiRequest, downloadDemoCsv, formatQar } from '../../lib/api';
import type { Order, OrderSnapshotItem, PaginationMeta } from '../../types';

interface AdminOrdersTabProps {
  onRefreshAnalytics: () => Promise<void>;
  showToast: (msg: string, type?: 'info' | 'error') => void;
}

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({
  onRefreshAnalytics,
  showToast,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const statuses = [
    'All',
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled',
    'Refunded',
  ];

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      if (fromDate) params.set('fromDate', fromDate);
      if (toDate) params.set('toDate', toDate);

      const res = await apiRequest<{ orders: Order[]; pagination: PaginationMeta }>(
        `/api/admin/orders?${params.toString()}`
      );
      setOrders(res.orders);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to fetch orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search, fromDate, toDate, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const updateOrderStatus = async (id: number, orderStatus: string, paymentStatus?: string) => {
    try {
      await apiRequest(`/api/admin/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ orderStatus, paymentStatus }),
      });
      showToast('Order status updated.');
      await Promise.all([loadOrders(), onRefreshAnalytics()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status', 'error');
    }
  };

  return (
    <div className="space-y-6 text-[#111310]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search order #, customer, phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="px-3.5 py-2 text-xs bg-white border border-[#111310]/20 w-60 focus:outline-none focus:border-[#111310]"
          />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-white border border-[#111310]/20"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 text-xs bg-white border border-[#111310]/20"
          />
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 text-xs bg-white border border-[#111310]/20"
          />
        </div>

        <button
          type="button"
          onClick={() => downloadDemoCsv('orders', 'athlotex-orders.csv')}
          className="px-4 py-2 bg-white border border-[#111310]/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#C7F36B] hover:border-[#111310] transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Orders CSV</span>
        </button>
      </div>

      <div className="bg-white border border-[#111310]/15 overflow-x-auto">
        <table className="w-full text-xs text-start tabular-nums">
          <thead className="bg-[#E9EAE4] border-b border-[#111310]/15 text-[#111310] font-mono uppercase">
            <tr>
              <th className="p-3.5 text-start">Order #</th>
              <th className="p-3.5 text-start">Customer</th>
              <th className="p-3.5 text-start">Location</th>
              <th className="p-3.5 text-start">Payment</th>
              <th className="p-3.5 text-end">Total</th>
              <th className="p-3.5 text-start">Order Status</th>
              <th className="p-3.5 text-end">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111310]/10">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[#858B82]">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-[#858B82]">
                  No orders found matching filters.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F4F3EE]">
                  <td className="p-3.5 font-mono font-bold text-[#111310]">{o.order_number}</td>
                  <td className="p-3.5">
                    <p className="font-semibold">{o.customer_name}</p>
                    <p className="text-[#858B82]">{o.phone}</p>
                  </td>
                  <td className="p-3.5 text-[#111310]/80">
                    {o.area}, {o.city}
                  </td>
                  <td className="p-3.5">
                    <span className="uppercase font-mono">{o.payment_method}</span>
                    <span className="text-[#858B82]"> · {o.payment_status}</span>
                  </td>
                  <td className="p-3.5 text-end font-bold">{formatQar(o.total_qar)}</td>
                  <td className="p-3.5">
                    <select
                      value={o.order_status}
                      onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                      className="px-2 py-1 border border-[#111310]/20 bg-white text-xs"
                    >
                      {statuses
                        .filter((s) => s !== 'All')
                        .map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                    </select>
                  </td>
                  <td className="p-3.5 text-end">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="px-3 py-1 border border-[#111310]/20 hover:bg-[#C7F36B] hover:border-[#111310] font-semibold transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination pagination={pagination} onPageChange={(next) => setPage(next)} />

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-[#111310]/70 flex items-center justify-center p-4">
          <div className="bg-[#F4F3EE] border border-[#111310] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#111310]/15 pb-4">
              <div>
                <p className="font-mono text-xs text-[#858B82]">{selectedOrder.order_number}</p>
                <h3 className="font-display text-lg font-extrabold uppercase text-[#111310]">
                  Order Details — {selectedOrder.customer_name}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-white border border-[#111310]/20 text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#C7F36B]"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button type="button" onClick={() => setSelectedOrder(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="font-mono font-bold uppercase text-[#858B82] mb-1">Contact</p>
                <p>{selectedOrder.email}</p>
                <p>Phone: {selectedOrder.phone}</p>
                <p>WhatsApp: {selectedOrder.whatsapp}</p>
              </div>
              <div>
                <p className="font-mono font-bold uppercase text-[#858B82] mb-1">
                  Qatar Delivery Address
                </p>
                <p>
                  {selectedOrder.street_address}, Bldg {selectedOrder.building_number}
                </p>
                <p>
                  {selectedOrder.area}, {selectedOrder.city}, {selectedOrder.country}
                </p>
                {selectedOrder.delivery_instructions && (
                  <p className="text-[#858B82] mt-1">
                    Note: {selectedOrder.delivery_instructions}
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#111310]/15 divide-y divide-[#111310]/10 text-xs">
              {(JSON.parse(selectedOrder.items_snapshot_json || '[]') as OrderSnapshotItem[]).map(
                (item, i) => (
                  <div key={i} className="p-3 flex justify-between">
                    <div>
                      <p className="font-semibold">{item.nameEn}</p>
                      <p className="text-[#858B82]">
                        SKU: {item.sku} · Qty: {item.quantity}{' '}
                        {[item.selectedSize, item.selectedColor, item.selectedFlavor]
                          .filter(Boolean)
                          .join(' / ')}
                      </p>
                    </div>
                    <span className="font-bold tabular-nums">
                      {formatQar(item.priceQar * item.quantity)}
                    </span>
                  </div>
                )
              )}
            </div>

            <div className="flex items-center justify-between text-sm font-display font-extrabold pt-2 border-t border-[#111310]/15 tabular-nums">
              <span>
                Payment: {selectedOrder.payment_method.toUpperCase()} (
                {selectedOrder.payment_status})
              </span>
              <span>Total: {formatQar(selectedOrder.total_qar)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
