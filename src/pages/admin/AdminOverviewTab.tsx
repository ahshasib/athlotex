import React from 'react';
import { Download } from 'lucide-react';
import { downloadDemoCsv, formatQar } from '../../lib/api';

export interface AnalyticsData {
  overview: {
    totalRevenueQar: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    pendingOrders: number;
    processingOrders: number;
    shippedOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    subscriberCount: number;
  };
  apparelVsSupplements: {
    apparelSalesQar: number;
    supplementsSalesQar: number;
  };
  paymentMethods: Array<{ method: string; count: number; totalQar: number }>;
  monthlySales: Array<{ month: string; revenueQar: number; orders: number }>;
  bestSellingProducts: Array<{ name: string; sku: string; units: number; revenueQar: number }>;
  recentOrders: Array<{
    id: number;
    order_number: string;
    customer_name: string;
    total_qar: number;
    payment_method: string;
    order_status: string;
    created_at: string;
  }>;
  recentCustomers: Array<{
    id: number;
    full_name: string;
    email: string;
    phone: string;
    created_at: string;
  }>;
}

export const AdminOverviewTab: React.FC<{ data: AnalyticsData | null }> = ({ data }) => {
  if (!data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-28 bg-[#E9EAE4] animate-pulse" />
        ))}
      </div>
    );
  }

  const {
    overview,
    apparelVsSupplements,
    paymentMethods,
    monthlySales,
    bestSellingProducts,
    recentOrders,
    recentCustomers,
  } = data;

  const combinedCatSales = Math.max(
    1,
    apparelVsSupplements.apparelSalesQar + apparelVsSupplements.supplementsSalesQar
  );
  const apparelPct = Math.round((apparelVsSupplements.apparelSalesQar / combinedCatSales) * 100);
  const supPct =
    apparelVsSupplements.apparelSalesQar + apparelVsSupplements.supplementsSalesQar === 0
      ? 0
      : 100 - apparelPct;

  const maxMonthlyRev = Math.max(1, ...monthlySales.map((m) => m.revenueQar));

  return (
    <div className="space-y-8 text-[#111310]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-extrabold uppercase text-[#111310]">
            Store Performance Overview
          </h2>
          <p className="text-xs text-[#858B82] mt-0.5">
            Live metrics computed from your LocalStorage Demo Store orders, inventory, and
            customer records.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => downloadDemoCsv('orders', 'athlotex-orders.csv')}
            className="px-3.5 py-2 bg-white border border-[#111310]/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#C7F36B] hover:border-[#111310] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Orders CSV</span>
          </button>
          <button
            type="button"
            onClick={() => downloadDemoCsv('inventory', 'athlotex-inventory.csv')}
            className="px-3.5 py-2 bg-white border border-[#111310]/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#C7F36B] hover:border-[#111310] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Inventory CSV</span>
          </button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <KpiCard label="Total Revenue" value={formatQar(overview.totalRevenueQar)} />
        <KpiCard label="Total Orders" value={String(overview.totalOrders)} />
        <KpiCard label="Catalog Products" value={String(overview.totalProducts)} />
        <KpiCard label="Registered Customers" value={String(overview.totalCustomers)} />
      </div>

      {/* Order Status + Stock Health Strip */}
      <div className="bg-white border border-[#111310]/15 p-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 tabular-nums">
        <MiniStat label="Pending" value={overview.pendingOrders} />
        <MiniStat label="Processing" value={overview.processingOrders} />
        <MiniStat label="Shipped" value={overview.shippedOrders} />
        <MiniStat label="Delivered" value={overview.deliveredOrders} />
        <MiniStat label="Cancelled" value={overview.cancelledOrders} />
        <MiniStat
          label="Low Stock (≤10)"
          value={overview.lowStockProducts}
          alert={overview.lowStockProducts > 0}
        />
        <MiniStat
          label="Out of Stock"
          value={overview.outOfStockProducts}
          alert={overview.outOfStockProducts > 0}
        />
      </div>

      {/* Charts & Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#111310]/15 p-6 space-y-5">
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310]">
            Monthly Sales (QAR)
          </h3>
          {monthlySales.length === 0 ? (
            <p className="text-xs text-[#858B82] py-8 text-center">
              No completed sales recorded yet. Revenue bars will appear as orders are placed.
            </p>
          ) : (
            <div className="space-y-3 tabular-nums">
              {monthlySales.map((m) => (
                <div key={m.month} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-mono text-[#858B82]">{m.month}</span>
                    <span className="font-bold text-[#111310]">
                      {formatQar(m.revenueQar)} ({m.orders} orders)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#E9EAE4]">
                    <div
                      className="h-full bg-[#111310]"
                      style={{
                        width: `${Math.max(4, Math.round((m.revenueQar / maxMonthlyRev) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#111310]/15 p-6 space-y-6 tabular-nums">
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-3">
              Activewear vs Supplements Sales
            </h3>
            <div className="w-full h-3 bg-[#E9EAE4] flex overflow-hidden">
              <div className="bg-[#111310] h-full" style={{ width: `${apparelPct}%` }} />
              <div className="bg-[#C7F36B] h-full" style={{ width: `${supPct}%` }} />
            </div>
            <div className="flex justify-between text-xs mt-2.5">
              <span>
                Activewear: <strong>{formatQar(apparelVsSupplements.apparelSalesQar)}</strong> (
                {apparelPct}%)
              </span>
              <span>
                Supplements: <strong>{formatQar(apparelVsSupplements.supplementsSalesQar)}</strong> (
                {supPct}%)
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#111310]/15">
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-3">
              Payment Method Breakdown
            </h3>
            {paymentMethods.length === 0 ? (
              <p className="text-xs text-[#858B82]">No payment records yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {paymentMethods.map((pm) => (
                  <div key={pm.method} className="flex justify-between">
                    <span className="uppercase font-mono text-[#858B82]">{pm.method}</span>
                    <span className="font-semibold">
                      {pm.count} orders · {formatQar(pm.totalQar)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Best Selling + Recent Orders + Recent Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-[#111310]/15 p-6">
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-4">
            Best-Selling Products
          </h3>
          {bestSellingProducts.length === 0 ? (
            <p className="text-xs text-[#858B82]">No sales volume recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#111310]/10 text-xs tabular-nums">
              {bestSellingProducts.map((p) => (
                <div key={p.sku} className="py-2.5 flex justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#111310] truncate">{p.name}</p>
                    <p className="font-mono text-[#858B82]">{p.sku}</p>
                  </div>
                  <div className="text-end shrink-0">
                    <p className="font-bold">{p.units} units</p>
                    <p className="text-[#858B82]">{formatQar(p.revenueQar)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#111310]/15 p-6">
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-4">
            Recent Orders
          </h3>
          {recentOrders.length === 0 ? (
            <p className="text-xs text-[#858B82]">No orders placed yet.</p>
          ) : (
            <div className="divide-y divide-[#111310]/10 text-xs tabular-nums">
              {recentOrders.map((o) => (
                <div key={o.id} className="py-2.5 flex justify-between gap-2">
                  <div>
                    <p className="font-mono font-semibold text-[#111310]">{o.order_number}</p>
                    <p className="text-[#858B82]">{o.customer_name}</p>
                  </div>
                  <div className="text-end">
                    <p className="font-bold">{formatQar(o.total_qar)}</p>
                    <p className="text-[#858B82]">{o.order_status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#111310]/15 p-6">
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#111310] mb-4">
            Recent Customers ({overview.subscriberCount} Newsletter)
          </h3>
          {recentCustomers.length === 0 ? (
            <p className="text-xs text-[#858B82]">No registered customers yet.</p>
          ) : (
            <div className="divide-y divide-[#111310]/10 text-xs">
              {recentCustomers.map((c) => (
                <div key={c.id} className="py-2.5">
                  <p className="font-semibold text-[#111310]">{c.full_name}</p>
                  <p className="text-[#858B82]">{c.email}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const KpiCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-white border border-[#111310]/15 p-5">
    <p className="text-[11px] font-mono uppercase tracking-wider text-[#858B82]">{label}</p>
    <p className="font-display text-2xl font-extrabold text-[#111310] mt-2">{value}</p>
  </div>
);

const MiniStat: React.FC<{ label: string; value: number; alert?: boolean }> = ({
  label,
  value,
  alert,
}) => (
  <div>
    <p className="text-[11px] font-mono text-[#858B82]">{label}</p>
    <p
      className={`text-lg font-display font-extrabold mt-0.5 ${
        alert ? 'bg-[#C7F36B] inline-block px-2 text-[#111310]' : 'text-[#111310]'
      }`}
    >
      {value}
    </p>
  </div>
);
