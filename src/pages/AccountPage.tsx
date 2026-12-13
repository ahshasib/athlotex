import React, { useEffect, useState } from 'react';
import { LogOut, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { apiRequest, formatQar } from '../lib/api';
import { Pagination } from '../components/Pagination';
import { ProductCard } from '../components/ProductCard';
import type { CustomerAddress, Order, PaginationMeta, Product } from '../types';

export const AccountPage: React.FC = () => {
  const { lang, t, customer, refreshCustomer, showToast } = useApp();
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'forgot'>('login');
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'wishlist'>('profile');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+974 ');
  const [regPass, setRegPass] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersPagination, setOrdersPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });

  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [wishlistPage, setWishlistPage] = useState(1);
  const [wishlistPagination, setWishlistPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);

  useEffect(() => {
    if (!customer) return;
    setFullName(customer.fullName);
    setPhone(customer.phone || '');
    setWhatsapp(customer.whatsapp || '');
    setAddresses(customer.addresses || []);
  }, [customer]);

  useEffect(() => {
    if (!customer) return;
    apiRequest<{ orders: Order[]; pagination: PaginationMeta }>(
      `/api/customer/orders?page=${ordersPage}&limit=8`
    )
      .then((r) => {
        setOrders(r.orders);
        if (r.pagination) setOrdersPagination(r.pagination);
      })
      .catch(() => {});
  }, [customer, ordersPage]);

  useEffect(() => {
    if (!customer) return;
    apiRequest<{ products: Product[]; pagination: PaginationMeta }>(
      `/api/customer/wishlist?page=${wishlistPage}&limit=8`
    )
      .then((r) => {
        setWishlistProducts(r.products);
        if (r.pagination) setWishlistPagination(r.pagination);
      })
      .catch(() => {});
  }, [customer, wishlistPage]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      await refreshCustomer();
      showToast(lang === 'ar' ? 'مرحباً بعودتك' : 'Signed in successfully.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Login failed', 'error');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: regName,
          email: regEmail,
          phone: regPhone,
          whatsapp: regPhone,
          password: regPass,
        }),
      });
      await refreshCustomer();
      showToast(lang === 'ar' ? 'تم إنشاء الحساب بنجاح' : 'Account created.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Registration failed', 'error');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail }),
      });
      setForgotMsg(res.message);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Request failed', 'error');
    }
  };

  const handleLogout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    await refreshCustomer();
    showToast(lang === 'ar' ? 'تم تسجيل الخروج' : 'Signed out.');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/customer/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName, phone, whatsapp, addresses }),
      });
      await refreshCustomer();
      showToast(lang === 'ar' ? 'تم حفظ البيانات' : 'Profile updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const addEmptyAddress = () => {
    setAddresses((prev) => [
      ...prev,
      {
        label: 'Doha Home',
        city: 'Doha',
        area: '',
        streetAddress: '',
        buildingNumber: '',
        apartmentNumber: '',
      },
    ]);
  };

  if (!customer) {
    return (
      <div className="bg-[#F4F3EE] min-h-[75vh] py-16 px-4 text-[#111310]">
        <div className="max-w-md mx-auto bg-white border border-[#111310]/15 p-8">
          <div className="mb-4 pb-3 border-b border-[#111310]/10 flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#858B82]">
              ATHLOTEX · MEMBER DEMO
            </span>
            <span className="px-2 py-0.5 bg-[#C7F36B] text-[#111310] text-[10px] font-mono font-bold uppercase">
              LOCALSTORAGE
            </span>
          </div>

          <div className="flex border-b border-[#111310]/15 mb-6 text-xs font-display font-bold uppercase tracking-wider">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className={`flex-1 pb-3 border-b-2 transition-colors ${
                authTab === 'login'
                  ? 'border-[#111310] text-[#111310]'
                  : 'border-transparent text-[#858B82]'
              }`}
            >
              {t.account.signIn}
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`flex-1 pb-3 border-b-2 transition-colors ${
                authTab === 'register'
                  ? 'border-[#111310] text-[#111310]'
                  : 'border-transparent text-[#858B82]'
              }`}
            >
              {t.account.register}
            </button>
          </div>

          {authTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.checkout.email}</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] text-xs font-display font-bold uppercase tracking-widest transition-colors"
              >
                {t.account.signIn}
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('forgot')}
                className="w-full text-xs text-[#858B82] hover:text-[#111310] underline pt-1"
              >
                {t.account.forgotPassword}
              </button>
            </form>
          )}

          {authTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.checkout.fullName}</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.checkout.email}</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.checkout.phone}</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] text-xs font-display font-bold uppercase tracking-widest transition-colors"
              >
                {t.account.register}
              </button>
            </form>
          )}

          {authTab === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <p className="text-xs text-[#858B82]">{t.account.forgotPassword}</p>
              <input
                type="email"
                required
                placeholder={t.checkout.email}
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
              />
              <button
                type="submit"
                className="w-full py-3.5 bg-[#111310] text-[#F4F3EE] hover:bg-[#C7F36B] hover:text-[#111310] text-xs font-display font-bold uppercase tracking-widest transition-colors"
              >
                Request Reset
              </button>
              {forgotMsg && <p className="text-xs text-[#111310]">{forgotMsg}</p>}
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className="text-xs underline text-[#858B82]"
              >
                Back to {t.account.signIn}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F3EE] min-h-[75vh] text-[#111310]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#111310]/15">
          <div>
            <p className="text-xs font-mono text-[#858B82]">{customer.email}</p>
            <h1 className="font-display text-3xl font-extrabold uppercase text-[#111310] mt-1">
              {customer.fullName}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2.5 border border-[#111310]/25 bg-white text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#111310] hover:text-[#F4F3EE] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.account.logout}</span>
          </button>
        </div>

        <div className="flex gap-2 mt-6 mb-8 border-b border-[#111310]/15">
          {(['profile', 'orders', 'wishlist'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-[#111310] text-[#111310] bg-[#C7F36B]/30'
                  : 'border-transparent text-[#858B82]'
              }`}
            >
              {tab === 'profile'
                ? t.account.profile
                : tab === 'orders'
                ? `${t.account.orders} (${ordersPagination.total || orders.length})`
                : `${t.account.wishlist} (${wishlistPagination.total || wishlistProducts.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-2xl bg-white border border-[#111310]/15 p-6 sm:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.checkout.fullName}</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.checkout.phone}</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.checkout.whatsapp}</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#111310]/25 bg-[#F4F3EE]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#111310]/15 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                  Saved Qatar Addresses
                </h2>
                <button
                  type="button"
                  onClick={addEmptyAddress}
                  className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Address
                </button>
              </div>

              {addresses.map((addr, idx) => (
                <div key={idx} className="p-4 border border-[#111310]/15 bg-[#E9EAE4] space-y-3">
                  <div className="flex justify-between items-center">
                    <input
                      type="text"
                      value={addr.label}
                      onChange={(e) => {
                        const next = [...addresses];
                        next[idx] = { ...addr, label: e.target.value };
                        setAddresses(next);
                      }}
                      placeholder="Label (Home / Office)"
                      className="text-xs font-bold bg-transparent border-b border-[#111310]/30 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setAddresses(addresses.filter((_, i) => i !== idx))}
                      className="text-[#858B82] hover:text-[#111310]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <input
                      type="text"
                      placeholder="City"
                      value={addr.city}
                      onChange={(e) => {
                        const next = [...addresses];
                        next[idx] = { ...addr, city: e.target.value };
                        setAddresses(next);
                      }}
                      className="px-2.5 py-2 border border-[#111310]/20 bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Area"
                      value={addr.area}
                      onChange={(e) => {
                        const next = [...addresses];
                        next[idx] = { ...addr, area: e.target.value };
                        setAddresses(next);
                      }}
                      className="px-2.5 py-2 border border-[#111310]/20 bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Street"
                      value={addr.streetAddress}
                      onChange={(e) => {
                        const next = [...addresses];
                        next[idx] = { ...addr, streetAddress: e.target.value };
                        setAddresses(next);
                      }}
                      className="px-2.5 py-2 border border-[#111310]/20 bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Building #"
                      value={addr.buildingNumber}
                      onChange={(e) => {
                        const next = [...addresses];
                        next[idx] = { ...addr, buildingNumber: e.target.value };
                        setAddresses(next);
                      }}
                      className="px-2.5 py-2 border border-[#111310]/20 bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="px-6 py-3.5 bg-[#C7F36B] text-[#111310] hover:bg-[#111310] hover:text-[#C7F36B] text-xs font-display font-bold uppercase tracking-widest transition-colors"
            >
              {t.account.saveProfile}
            </button>
          </form>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-[#E9EAE4] border border-[#111310]/15 p-10 text-center text-sm text-[#858B82]">
                No orders placed yet.{' '}
                <Link to="/shop" className="underline text-[#111310] font-semibold">
                  {t.cart.continueShopping}
                </Link>
              </div>
            ) : (
              <>
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="bg-white border border-[#111310]/15 p-6 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-mono text-[#858B82]">{o.order_number}</p>
                      <p className="text-sm font-bold text-[#111310] mt-1">
                        {o.order_status} · {o.payment_status}
                      </p>
                      <p className="text-xs text-[#858B82] mt-1">{o.created_at}</p>
                    </div>
                    <div className="text-end tabular-nums">
                      <p className="text-base font-display font-extrabold text-[#111310]">
                        {formatQar(o.total_qar, lang)}
                      </p>
                      <Link
                        to="/track-order"
                        className="text-xs underline text-[#858B82] hover:text-[#111310]"
                      >
                        {t.nav.trackOrder}
                      </Link>
                    </div>
                  </div>
                ))}
                <Pagination
                  pagination={ordersPagination}
                  onPageChange={(p) => setOrdersPage(p)}
                />
              </>
            )}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlistProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <Pagination
              pagination={wishlistPagination}
              onPageChange={(p) => setWishlistPage(p)}
            />
          </>
        )}
      </div>
    </div>
  );
};
