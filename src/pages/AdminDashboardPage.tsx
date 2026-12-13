import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Boxes,
  Building2,
  FolderTree,
  Image as ImageIcon,
  LayoutTemplate,
  LogOut,
  MessageSquare,
  Package,
  RotateCcw,
  Settings,
  ShoppingCart,
  Tag,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { apiRequest, resetDemoStore } from '../lib/api';
import type { Category, HomepageContent, MediaAsset, WebsiteSettings } from '../types';
import { AdminAuthGate } from './admin/AdminAuthGate';
import { AdminOverviewTab, type AnalyticsData } from './admin/AdminOverviewTab';
import { AdminProductsTab } from './admin/AdminProductsTab';
import { AdminOrdersTab } from './admin/AdminOrdersTab';
import { AdminPartnershipsTab } from './admin/AdminPartnershipsTab';
import { AdminReviewsSubscribersTab } from './admin/AdminReviewsSubscribersTab';
import {
  AdminCategoriesTab,
  AdminCouponsTab,
  AdminCustomersTab,
  AdminInventoryTab,
} from './admin/AdminOperationsTabs';
import {
  AdminCmsTab,
  AdminMediaLibraryTab,
  AdminSettingsTab,
} from './admin/AdminCmsSettingsTabs';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'inventory'
  | 'customers'
  | 'coupons'
  | 'partnerships'
  | 'community'
  | 'cms'
  | 'media'
  | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { homepage, settings, refreshStorefront, showToast } = useApp();

  const [authState, setAuthState] = useState<{
    loading: boolean;
    authenticated: boolean;
    needsSetup: boolean;
    authorizedEmail: string;
    email: string | null;
  }>({
    loading: true,
    authenticated: false,
    needsSetup: false,
    authorizedEmail: 'athlotexadmin@gmail.com',
    email: null,
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [coupons, setCoupons] = useState<
    Array<{
      id: number;
      code: string;
      discount_type: 'percentage' | 'fixed';
      discount_value: number;
      min_order_qar: number;
      expires_at: string | null;
      usage_limit: number;
      used_count: number;
      is_active: number;
    }>
  >([]);
  const [media, setMedia] = useState<{ assets: MediaAsset[]; cloudinaryConfigured: boolean }>({
    assets: [],
    cloudinaryConfigured: false,
  });

  const checkAuth = useCallback(async () => {
    try {
      const status = await apiRequest<{
        authenticated: boolean;
        needsSetup: boolean;
        authorizedEmail: string;
        email: string | null;
      }>('/api/admin/auth/status');
      setAuthState({ loading: false, ...status });
    } catch {
      setAuthState((prev) => ({ ...prev, loading: false, authenticated: false }));
    }
  }, []);

  const loadCoreAdminData = useCallback(async () => {
    if (!authState.authenticated) return;
    try {
      const [an, cat, coup, med] = await Promise.all([
        apiRequest<AnalyticsData>('/api/admin/analytics'),
        apiRequest<{ categories: Category[] }>('/api/admin/categories'),
        apiRequest<{ coupons: typeof coupons }>('/api/admin/coupons'),
        apiRequest<typeof media>('/api/admin/media'),
      ]);
      setAnalytics(an);
      setCategories(cat.categories);
      setCoupons(coup.coupons);
      setMedia(med);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to fetch admin data', 'error');
    }
  }, [authState.authenticated, showToast]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (authState.authenticated) {
      loadCoreAdminData();
    }
  }, [authState.authenticated, loadCoreAdminData]);

  const handleLogout = async () => {
    await apiRequest('/api/admin/auth/logout', { method: 'POST' });
    await checkAuth();
  };

  const handleResetDemo = async () => {
    resetDemoStore();
    await Promise.all([refreshStorefront(), loadCoreAdminData()]);
    showToast('Demo catalog, orders, and homepage reset to factory defaults.');
  };

  if (authState.loading) {
    return (
      <div className="min-h-screen bg-[#F4F3EE] flex items-center justify-center text-xs font-mono uppercase tracking-widest text-[#858B82]">
        Loading ATHLOTEX Admin Demo Console...
      </div>
    );
  }

  if (!authState.authenticated) {
    return (
      <AdminAuthGate
        authorizedEmail={authState.authorizedEmail}
        needsSetup={authState.needsSetup}
        onAuthenticated={checkAuth}
      />
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: 'Analytics Overview', icon: BarChart3 },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'partnerships', label: 'Gym Partnerships', icon: Building2 },
    { id: 'community', label: 'Reviews & Newsletter', icon: MessageSquare },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'cms', label: 'Homepage CMS', icon: LayoutTemplate },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'settings', label: 'Settings & Inbox', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F4F3EE] text-[#111310] flex flex-col lg:flex-row" dir="ltr">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#111310] text-[#E9EAE4] shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-e border-white/10">
        <div>
          <div className="p-6 border-b border-white/10 flex items-center justify-between gap-2">
            <BrandLogo variant="dark" className="text-base" />
            <span className="px-2 py-0.5 bg-[#C7F36B] text-[#111310] text-[9px] font-mono font-bold uppercase tracking-widest">
              DEMO
            </span>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2.5 text-xs font-medium flex items-center gap-3 whitespace-nowrap shrink-0 transition-colors text-start ${
                    active
                      ? 'bg-[#C7F36B] text-[#111310] font-bold'
                      : 'text-[#E9EAE4]/70 hover:text-[#F4F3EE] hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 hidden lg:block space-y-3">
          <div className="text-[11px] text-[#858B82] truncate font-mono">{authState.email}</div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex-1 py-2 text-center border border-white/20 text-xs text-[#F4F3EE] hover:border-[#C7F36B] hover:text-[#C7F36B] transition-colors"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="px-3 py-2 border border-white/20 text-xs text-[#F4F3EE] hover:border-[#C7F36B] hover:text-[#C7F36B] inline-flex items-center gap-1 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-[#111310]/15 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center flex-wrap gap-3 text-xs">
            <span className="text-[#858B82] font-mono">
              ATHLOTEX Admin <span className="mx-1">/</span>
              <strong className="text-[#111310]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </strong>
            </span>
            <span className="px-2.5 py-0.5 bg-[#E9EAE4] border border-[#111310]/15 text-[10px] font-mono font-bold uppercase tracking-wider text-[#111310]">
              DEMO MODE · LOCALSTORAGE
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleResetDemo}
              className="px-3 py-1.5 border border-[#111310]/20 bg-[#F4F3EE] hover:bg-[#C7F36B] text-[11px] font-mono font-bold uppercase tracking-wider text-[#111310] inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Data</span>
            </button>

            <div className="flex items-center gap-3 lg:hidden">
              <Link to="/" className="text-xs underline font-semibold">
                Storefront
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs font-mono font-bold uppercase text-[#111310] underline"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="p-6 lg:p-8 flex-1 overflow-y-auto">
          {activeTab === 'overview' && <AdminOverviewTab data={analytics} />}
          {activeTab === 'products' && (
            <AdminProductsTab
              categories={categories}
              onRefreshStorefront={async () => {
                await Promise.all([loadCoreAdminData(), refreshStorefront()]);
              }}
              showToast={showToast}
            />
          )}
          {activeTab === 'categories' && (
            <AdminCategoriesTab
              categories={categories}
              onRefresh={async () => {
                await Promise.all([loadCoreAdminData(), refreshStorefront()]);
              }}
              showToast={showToast}
            />
          )}
          {activeTab === 'orders' && (
            <AdminOrdersTab onRefreshAnalytics={loadCoreAdminData} showToast={showToast} />
          )}
          {activeTab === 'inventory' && (
            <AdminInventoryTab onRefreshAnalytics={loadCoreAdminData} showToast={showToast} />
          )}
          {activeTab === 'customers' && <AdminCustomersTab />}
          {activeTab === 'partnerships' && <AdminPartnershipsTab showToast={showToast} />}
          {activeTab === 'community' && <AdminReviewsSubscribersTab showToast={showToast} />}
          {activeTab === 'coupons' && (
            <AdminCouponsTab coupons={coupons} onRefresh={loadCoreAdminData} showToast={showToast} />
          )}
          {activeTab === 'cms' && homepage && (
            <AdminCmsTab
              homepage={homepage}
              onSave={async (next: HomepageContent) => {
                await apiRequest('/api/admin/homepage', {
                  method: 'PUT',
                  body: JSON.stringify(next),
                });
                await refreshStorefront();
                showToast('Homepage content published.');
              }}
              showToast={showToast}
            />
          )}
          {activeTab === 'media' && (
            <AdminMediaLibraryTab
              media={media}
              onRefresh={loadCoreAdminData}
              showToast={showToast}
            />
          )}
          {activeTab === 'settings' && settings && (
            <AdminSettingsTab
              settings={settings}
              onSave={async (next: WebsiteSettings) => {
                await apiRequest('/api/admin/settings', {
                  method: 'PUT',
                  body: JSON.stringify(next),
                });
                await refreshStorefront();
                showToast('Website settings updated.');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
};
