import React, { useState } from 'react';
import { LogOut, Search } from 'lucide-react';
import type { PageRoute } from '../types';
import { formatINR, formatWhatsAppUrl, useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

export const BuyerDashboard: React.FC<{ navigate: (next: PageRoute) => void }> = ({ navigate }) => {
  const { state, currentUser, logout } = useStore();
  const { t, tCategory, tDistrict, tUnit, tStatus } = useLanguage();
  const [search, setSearch] = useState('');

  if (!currentUser || currentUser.role !== 'buyer') {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">{t('buyer_access_req')}</h1>
        <button type="button" onClick={() => navigate({ name: 'login', role: 'buyer' })} className="mt-4 rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          {t('buyer_go_login')}
        </button>
      </div>
    );
  }

  const buyer = state.buyers.find((b) => b.user_id === currentUser.user_id);
  const myEnquiries = state.enquiries.filter((e) => e.buyer_id === buyer?.buyer_id);
  const myOrders = state.orders.filter((o) => o.buyer_id === buyer?.buyer_id);
  const approvedCrops = state.crops
    .filter((c) => c.approval_status === 'approved')
    .filter((c) => !search.trim() || c.crop_name.toLowerCase().includes(search.toLowerCase()) || c.district.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="flex flex-col gap-4 border-b border-[#E0E7E1] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#7B5D0B]">{t('buyer_workspace')} · {buyer?.location}</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#133A20]">{t('farmer_welcome', { name: currentUser.name })}</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => navigate({ name: 'explore' })} className="rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
            {t('buyer_full_market')}
          </button>
          <button type="button" onClick={() => { logout(); navigate({ name: 'home' }); }} className="inline-flex items-center gap-1.5 rounded-md border border-[#E0E7E1] bg-white px-3 py-2 text-sm font-medium text-[#526157] hover:text-[#9E2A22] cursor-pointer">
            <LogOut className="h-4 w-4" />
            {t('farmer_signout')}
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526157]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('buyer_search')}
            className="w-full rounded-md border border-[#CBD5CD] bg-white py-2 pl-9 pr-3 text-sm focus:border-[#1E5631] focus:outline-none"
          />
        </div>
        <div className="text-xs text-[#526157] tabular-nums">
          {t('buyer_summary', { crops: approvedCrops.length, enquiries: myEnquiries.length })}
        </div>
      </div>

      <section className="mt-6">
        <h2 className="text-lg font-semibold text-[#17211A]">{t('buyer_avail_title')}</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
                <th className="px-4 py-3 font-medium">{t('col_category')}</th>
                <th className="px-4 py-3 font-medium">{t('col_district')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_price')}</th>
                <th className="px-4 py-3 font-medium">{t('col_farmer_contact')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {approvedCrops.map((crop) => {
                const f = state.farmers.find((item) => item.farmer_id === crop.farmer_id);
                const fu = state.users.find((item) => item.user_id === f?.user_id);
                return (
                  <tr key={crop.crop_id} className="hover:bg-[#F8FAF7]">
                    <td className="px-4 py-3 font-medium text-[#17211A]">{crop.crop_name}</td>
                    <td className="px-4 py-3 text-[#526157]">{tCategory(crop.category)}</td>
                    <td className="px-4 py-3 text-[#526157]">{tDistrict(crop.district)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#133A20]">₹{formatINR(crop.price)}/{tUnit(crop.unit)}</td>
                    <td className="px-4 py-3 text-xs text-[#526157]">
                      {fu?.name} · <span className="font-mono tabular-nums">{fu?.phone}</span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {crop.availability_status !== 'sold' && crop.quantity > 0 && (
                        <button
                          type="button"
                          onClick={() => navigate({ name: 'buy_crop', cropId: crop.crop_id })}
                          className="mr-2.5 rounded bg-[#1E5631] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#133A20] cursor-pointer"
                        >
                          {t('btn_buy_now')}
                        </button>
                      )}
                      <button type="button" onClick={() => navigate({ name: 'contact_farmer', cropId: crop.crop_id })} className="mr-2 text-xs font-semibold text-[#1E5631] hover:underline cursor-pointer">
                        {t('btn_enquiry')}
                      </button>
                      <button type="button" onClick={() => navigate({ name: 'crop_details', cropId: crop.crop_id })} className="mr-2 text-xs font-medium text-[#526157] hover:underline cursor-pointer">
                        {t('buyer_details')}
                      </button>
                      {fu?.phone && (
                        <a href={formatWhatsAppUrl(fu.phone, crop.crop_name)} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#7B5D0B] hover:underline">
                          {t('explore_btn_whatsapp')}
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-[#17211A]">{t('buyer_my_orders')}</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_order_id')}</th>
                <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
                <th className="px-4 py-3 font-medium">{t('col_farmer')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_quantity')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_total')}</th>
                <th className="px-4 py-3 font-medium">{t('col_payment')}</th>
                <th className="px-4 py-3 font-medium">{t('col_status')}</th>
                <th className="px-4 py-3 font-medium">{t('col_date')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {myOrders.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-6 text-center text-[#526157]">{t('buyer_no_orders')}</td></tr>
              ) : (
                myOrders.map((ord) => {
                  const crop = state.crops.find((c) => c.crop_id === ord.crop_id);
                  const f = state.farmers.find((item) => item.farmer_id === ord.farmer_id);
                  const fu = state.users.find((item) => item.user_id === f?.user_id);
                  return (
                    <tr key={ord.order_id} className="hover:bg-[#F8FAF7]">
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">#{ord.order_id}</td>
                      <td className="px-4 py-3 font-medium text-[#17211A]">{crop?.crop_name ?? 'Crop'}</td>
                      <td className="px-4 py-3 text-[#526157]">{fu?.name ?? 'Farmer'}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{ord.quantity} {tUnit(ord.unit)}</td>
                      <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-[#133A20]">₹{formatINR(ord.total_amount)}</td>
                      <td className="px-4 py-3 text-xs text-[#526157]">
                        {ord.payment_method === 'cod' ? t('buy_pay_cod') : t('buy_pay_upi')}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#1E5631]">{tStatus(ord.order_status)}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">{ord.created_at}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-[#17211A]">{t('buyer_my_enq')}</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
                <th className="px-4 py-3 font-medium">{t('col_farmer')}</th>
                <th className="px-4 py-3 font-medium">{t('col_message')}</th>
                <th className="px-4 py-3 font-medium">{t('col_status')}</th>
                <th className="px-4 py-3 font-medium">{t('col_date')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {myEnquiries.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-[#526157]">{t('buyer_no_enq')}</td></tr>
              ) : (
                myEnquiries.map((eq) => {
                  const crop = state.crops.find((c) => c.crop_id === eq.crop_id);
                  const f = state.farmers.find((item) => item.farmer_id === eq.farmer_id);
                  const fu = state.users.find((item) => item.user_id === f?.user_id);
                  return (
                    <tr key={eq.enquiry_id}>
                      <td className="px-4 py-3 font-medium text-[#17211A]">{crop?.crop_name}</td>
                      <td className="px-4 py-3 text-[#526157]">{fu?.name}</td>
                      <td className="px-4 py-3 text-[#526157]">{eq.message}</td>
                      <td className="px-4 py-3 font-medium text-[#133A20]">{tStatus(eq.enquiry_status)}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">{eq.created_at}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
