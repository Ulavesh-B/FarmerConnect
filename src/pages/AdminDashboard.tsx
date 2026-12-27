import React, { useState } from 'react';
import { LogOut, RotateCcw } from 'lucide-react';
import type { PageRoute, PriceUnit } from '../types';
import { DISTRICTS } from '../data/seedData';
import { formatINR, useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

export const AdminDashboard: React.FC<{ navigate: (next: PageRoute) => void }> = ({ navigate }) => {
  const {
    state,
    currentUser,
    logout,
    setCropApproval,
    deleteCrop,
    toggleUserStatus,
    addCategory,
    deleteCategory,
    addMarketPrice,
    deleteMarketPrice,
    resetDemoData,
  } = useStore();
  const { t, tCategory, tDistrict, tUnit, tStatus, tRole } = useLanguage();

  const [tab, setTab] = useState<'crops' | 'farmers' | 'users' | 'categories' | 'prices'>('crops');
  const [newCategory, setNewCategory] = useState('');
  const [newPrice, setNewPrice] = useState({
    crop_name: '',
    market_name: '',
    district: 'Mandya',
    price: '',
    unit: 'quintal' as PriceUnit,
    date: new Date().toISOString().slice(0, 10),
  });

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">{t('admin_access_req')}</h1>
        <button type="button" onClick={() => navigate({ name: 'login', role: 'admin' })} className="mt-4 rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          {t('admin_go_login')}
        </button>
      </div>
    );
  }

  const pendingCount = state.crops.filter((c) => c.approval_status === 'pending').length;
  const approvedCount = state.crops.filter((c) => c.approval_status === 'approved').length;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="flex flex-col gap-4 border-b border-[#E0E7E1] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#7B5D0B]">{t('admin_console')}</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#133A20]">{t('admin_title')}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={resetDemoData} className="inline-flex items-center gap-1.5 rounded-md border border-[#E0E7E1] bg-white px-3 py-2 text-xs font-medium text-[#526157] hover:text-[#133A20] cursor-pointer">
            <RotateCcw className="h-3.5 w-3.5" />
            {t('admin_reset')}
          </button>
          <button type="button" onClick={() => { logout(); navigate({ name: 'home' }); }} className="inline-flex items-center gap-1.5 rounded-md border border-[#E0E7E1] bg-white px-3 py-2 text-xs font-medium text-[#526157] hover:text-[#9E2A22] cursor-pointer">
            <LogOut className="h-3.5 w-3.5" />
            {t('farmer_signout')}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-5">
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-4">
          <div className="text-xs text-[#526157]">{t('admin_kpi_farmers')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{state.farmers.length}</div>
        </div>
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-4">
          <div className="text-xs text-[#526157]">{t('admin_kpi_buyers')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{state.buyers.length}</div>
        </div>
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-4">
          <div className="text-xs text-[#526157]">{t('admin_kpi_listings')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{state.crops.length}</div>
        </div>
        <div className="rounded-lg border border-[#E7D89E] bg-[#FAF4DC] p-4">
          <div className="text-xs text-[#7B5D0B]">{t('admin_kpi_pending')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#7B5D0B]">{pendingCount}</div>
        </div>
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-4">
          <div className="text-xs text-[#526157]">{t('admin_kpi_approved')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{approvedCount}</div>
        </div>
      </div>

      {/* Management Tabs */}
      <div className="mt-8 inline-flex flex-wrap gap-1 rounded-md bg-[#E6F0E8] p-1">
        {[
          { key: 'crops', label: t('admin_tab_crops') },
          { key: 'farmers', label: `${t('admin_tab_farmers')} (${state.farmers.length})` },
          { key: 'users', label: t('admin_tab_users') },
          { key: 'categories', label: t('admin_tab_categories') },
          { key: 'prices', label: t('admin_tab_prices') },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as typeof tab)}
            className={`rounded px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              tab === item.key ? 'bg-white text-[#133A20] shadow-xs' : 'text-[#526157] hover:text-[#133A20]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Crop Approvals */}
      {tab === 'crops' && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
                <th className="px-4 py-3 font-medium">{t('col_farmer')}</th>
                <th className="px-4 py-3 font-medium">{t('col_category')}</th>
                <th className="px-4 py-3 font-medium">{t('col_district')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_price')}</th>
                <th className="px-4 py-3 font-medium">{t('col_status')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {state.crops.map((c) => {
                const f = state.farmers.find((item) => item.farmer_id === c.farmer_id);
                const fu = state.users.find((item) => item.user_id === f?.user_id);
                return (
                  <tr key={c.crop_id}>
                    <td className="px-4 py-3 font-medium text-[#17211A]">{c.crop_name}</td>
                    <td className="px-4 py-3 text-[#526157]">{fu?.name}</td>
                    <td className="px-4 py-3 text-[#526157]">{tCategory(c.category)}</td>
                    <td className="px-4 py-3 text-[#526157]">{tDistrict(c.district)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">₹{formatINR(c.price)}/{tUnit(c.unit)}</td>
                    <td className="px-4 py-3 font-medium text-[#17211A]">{tStatus(c.approval_status)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <button type="button" onClick={() => setCropApproval(c.crop_id, 'approved')} className="rounded bg-[#1E5631] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer">{t('admin_approve')}</button>
                      <button type="button" onClick={() => setCropApproval(c.crop_id, 'rejected')} className="rounded border border-[#E7D89E] bg-[#FAF4DC] px-2.5 py-1 text-xs font-semibold text-[#7B5D0B] cursor-pointer">{t('admin_reject')}</button>
                      <button type="button" onClick={() => deleteCrop(c.crop_id)} className="rounded border border-[#F2C6C2] bg-[#FDF2F1] px-2.5 py-1 text-xs font-semibold text-[#9E2A22] cursor-pointer">{t('admin_delete')}</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Registered Farmers List */}
      {tab === 'farmers' && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_name')}</th>
                <th className="px-4 py-3 font-medium">{t('col_village')}</th>
                <th className="px-4 py-3 font-medium">{t('col_district')}</th>
                <th className="px-4 py-3 font-medium">{t('col_state')}</th>
                <th className="px-4 py-3 font-medium">{t('explore_farm_size')}</th>
                <th className="px-4 py-3 font-medium">{t('col_phone')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('explore_crops_listed')}</th>
                <th className="px-4 py-3 font-medium">{t('col_status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {state.farmers.map((f) => {
                const u = state.users.find((item) => item.user_id === f.user_id);
                const count = state.crops.filter((c) => c.farmer_id === f.farmer_id).length;
                return (
                  <tr key={f.farmer_id}>
                    <td className="px-4 py-3 font-medium text-[#17211A]">
                      {u?.name}
                      <div className="text-xs font-normal text-[#526157]">{u?.email}</div>
                    </td>
                    <td className="px-4 py-3 text-[#526157]">{f.village}</td>
                    <td className="px-4 py-3 text-[#526157]">{tDistrict(f.district)}</td>
                    <td className="px-4 py-3 text-[#526157]">{f.state}</td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">
                      {f.farm_size_acres ? `${f.farm_size_acres} ${t('home_acres')}` : '—'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">{u?.phone}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#133A20]">{count}</td>
                    <td className="px-4 py-3 text-[#1E5631] font-medium">{tStatus(u?.status ?? 'active')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Users */}
      {tab === 'users' && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_name')}</th>
                <th className="px-4 py-3 font-medium">{t('col_email')}</th>
                <th className="px-4 py-3 font-medium">{t('col_phone')}</th>
                <th className="px-4 py-3 font-medium">{t('col_role')}</th>
                <th className="px-4 py-3 font-medium">{t('col_status')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {state.users.map((u) => (
                <tr key={u.user_id}>
                  <td className="px-4 py-3 font-medium text-[#17211A]">{u.name}</td>
                  <td className="px-4 py-3 text-[#526157]">{u.email}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">{u.phone}</td>
                  <td className="px-4 py-3">{tRole(u.role)}</td>
                  <td className="px-4 py-3">{tStatus(u.status)}</td>
                  <td className="px-4 py-3 text-right">
                    {u.role === 'admin' ? (
                      <span className="text-xs text-[#526157]">{t('admin_protected')}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u.user_id)}
                        className={`rounded px-3 py-1 text-xs font-semibold cursor-pointer ${
                          u.status === 'active'
                            ? 'border border-[#F2C6C2] bg-[#FDF2F1] text-[#9E2A22]'
                            : 'bg-[#1E5631] text-white'
                        }`}
                      >
                        {u.status === 'active' ? t('admin_suspend') : t('admin_activate')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 4: Categories */}
      {tab === 'categories' && (
        <div className="mt-4 max-w-xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addCategory(newCategory);
              setNewCategory('');
            }}
            className="flex gap-2"
          >
            <input
              required
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder={t('admin_new_cat_placeholder')}
              className="flex-1 rounded-md border border-[#CBD5CD] bg-white px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
            />
            <button type="submit" className="rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
              {t('admin_add_cat')}
            </button>
          </form>
          <div className="mt-4 overflow-hidden rounded-lg border border-[#E0E7E1] bg-white">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-[#E0E7E1]">
                {state.categories.map((cat) => (
                  <tr key={cat.category_id}>
                    <td className="px-4 py-2.5 font-medium text-[#17211A]">{tCategory(cat.category_name)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button type="button" onClick={() => deleteCategory(cat.category_id)} className="text-xs font-semibold text-[#9E2A22] hover:underline cursor-pointer">
                        {t('admin_remove')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Market Prices */}
      {tab === 'prices' && (
        <div className="mt-4 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addMarketPrice({
                crop_name: newPrice.crop_name,
                market_name: newPrice.market_name,
                district: newPrice.district,
                price: Number(newPrice.price),
                unit: newPrice.unit,
                date: newPrice.date,
              });
              setNewPrice({ ...newPrice, crop_name: '', market_name: '', price: '' });
            }}
            className="grid grid-cols-1 gap-3 rounded-lg border border-[#E0E7E1] bg-white p-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            <input required placeholder={t('admin_price_crop')} value={newPrice.crop_name} onChange={(e) => setNewPrice({ ...newPrice, crop_name: e.target.value })} className="rounded border border-[#CBD5CD] px-3 py-2 text-sm" />
            <input required placeholder={t('admin_price_market')} value={newPrice.market_name} onChange={(e) => setNewPrice({ ...newPrice, market_name: e.target.value })} className="rounded border border-[#CBD5CD] px-3 py-2 text-sm" />
            <select required value={newPrice.district} onChange={(e) => setNewPrice({ ...newPrice, district: e.target.value })} className="rounded border border-[#CBD5CD] bg-white px-3 py-2 text-sm">
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>{tDistrict(d)}</option>
              ))}
            </select>
            <input required type="number" step="0.01" placeholder={t('admin_price_amount')} value={newPrice.price} onChange={(e) => setNewPrice({ ...newPrice, price: e.target.value })} className="rounded border border-[#CBD5CD] px-3 py-2 text-sm font-mono" />
            <select value={newPrice.unit} onChange={(e) => setNewPrice({ ...newPrice, unit: e.target.value as PriceUnit })} className="rounded border border-[#CBD5CD] bg-white px-3 py-2 text-sm">
              <option value="quintal">{t('prices_per', { unit: tUnit('quintal') })}</option>
              <option value="kg">{t('prices_per', { unit: tUnit('kg') })}</option>
            </select>
            <button type="submit" className="rounded bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
              {t('admin_add_price')}
            </button>
          </form>

          <div className="overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
                <tr>
                  <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
                  <th className="px-4 py-3 font-medium">{t('col_market')}</th>
                  <th className="px-4 py-3 font-medium">{t('col_district')}</th>
                  <th className="px-4 py-3 font-medium text-right">{t('col_price')}</th>
                  <th className="px-4 py-3 font-medium">{t('col_updated')}</th>
                  <th className="px-4 py-3 font-medium text-right">{t('col_action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0E7E1]">
                {state.marketPrices.map((p) => (
                  <tr key={p.price_id}>
                    <td className="px-4 py-3 font-medium">{p.crop_name}</td>
                    <td className="px-4 py-3 text-[#526157]">{p.market_name}</td>
                    <td className="px-4 py-3 text-[#526157]">{tDistrict(p.district)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">₹{formatINR(p.price)}/{tUnit(p.unit)}</td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">{p.date}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => deleteMarketPrice(p.price_id)} className="text-xs font-semibold text-[#9E2A22] hover:underline cursor-pointer">
                        {t('admin_delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
