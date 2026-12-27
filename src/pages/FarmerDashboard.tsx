import React, { useState } from 'react';
import { Plus, Trash2, Edit3, LogOut } from 'lucide-react';
import type { AvailabilityStatus, OrderStatus, PageRoute, PriceUnit } from '../types';
import { DISTRICTS, DISTRICT_STATE_MAP } from '../data/seedData';
import { formatINR, useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

interface FarmerProps {
  navigate: (next: PageRoute) => void;
}

export const FarmerDashboard: React.FC<FarmerProps> = ({ navigate }) => {
  const { state, currentUser, logout, updateEnquiryStatus, updateOrderStatus } = useStore();
  const { t, tCategory, tDistrict, tUnit, tStatus } = useLanguage();

  if (!currentUser || currentUser.role !== 'farmer') {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">{t('farmer_access_req')}</h1>
        <p className="mt-2 text-sm text-[#526157]">{t('farmer_access_sub')}</p>
        <button type="button" onClick={() => navigate({ name: 'login', role: 'farmer' })} className="mt-5 rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
          {t('farmer_go_login')}
        </button>
      </div>
    );
  }

  const farmer = state.farmers.find((f) => f.user_id === currentUser.user_id);
  const myCrops = state.crops.filter((c) => c.farmer_id === farmer?.farmer_id);
  const myEnquiries = state.enquiries.filter((e) => e.farmer_id === farmer?.farmer_id);
  const myOrders = state.orders.filter((o) => o.farmer_id === farmer?.farmer_id);

  const availableCount = myCrops.filter((c) => c.availability_status === 'available').length;
  const soldCount = myCrops.filter((c) => c.availability_status === 'sold').length;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="flex flex-col gap-4 border-b border-[#E0E7E1] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#7B5D0B]">
            {t('farmer_workspace')} · {farmer?.village}, {tDistrict(farmer?.district ?? '')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#133A20]">
            {t('farmer_welcome', { name: currentUser.name })}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate({ name: 'add_crop' })} className="inline-flex items-center gap-1.5 rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white hover:bg-[#133A20] cursor-pointer">
            <Plus className="h-4 w-4" />
            {t('farmer_add_crop')}
          </button>
          <button type="button" onClick={() => navigate({ name: 'manage_crops' })} className="rounded-md border border-[#1E5631] px-4 py-2 text-sm font-semibold text-[#1E5631] hover:bg-[#F2F7F3] cursor-pointer">
            {t('farmer_manage_crops')}
          </button>
          <button type="button" onClick={() => navigate({ name: 'farmer_profile' })} className="rounded-md border border-[#E0E7E1] bg-white px-4 py-2 text-sm font-medium text-[#526157] hover:text-[#17211A] cursor-pointer">
            {t('farmer_profile')}
          </button>
          <button type="button" onClick={() => { logout(); navigate({ name: 'home' }); }} className="inline-flex items-center gap-1.5 rounded-md border border-[#E0E7E1] bg-white px-3 py-2 text-sm font-medium text-[#526157] hover:text-[#9E2A22] cursor-pointer">
            <LogOut className="h-4 w-4" />
            {t('farmer_signout')}
          </button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-5">
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-5">
          <div className="text-xs text-[#526157]">{t('farmer_kpi_total')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{myCrops.length}</div>
        </div>
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-5">
          <div className="text-xs text-[#526157]">{t('farmer_kpi_avail')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{availableCount}</div>
        </div>
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-5">
          <div className="text-xs text-[#526157]">{t('farmer_kpi_sold')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{soldCount}</div>
        </div>
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-5">
          <div className="text-xs text-[#526157]">{t('farmer_orders_title')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{myOrders.length}</div>
        </div>
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-5">
          <div className="text-xs text-[#526157]">{t('farmer_kpi_enq')}</div>
          <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">{myEnquiries.length}</div>
        </div>
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#17211A]">{t('farmer_recent_title')}</h2>
          <button type="button" onClick={() => navigate({ name: 'manage_crops' })} className="text-xs font-semibold text-[#1E5631] hover:underline cursor-pointer">
            {t('farmer_view_all')}
          </button>
        </div>
        <div className="mt-3 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
                <th className="px-4 py-3 font-medium">{t('col_category')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_quantity')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_price')}</th>
                <th className="px-4 py-3 font-medium">{t('col_availability')}</th>
                <th className="px-4 py-3 font-medium">{t('col_admin_review')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {myCrops.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-[#526157]">{t('farmer_no_crops')}</td></tr>
              ) : (
                myCrops.map((crop) => (
                  <tr key={crop.crop_id} className="hover:bg-[#F8FAF7]">
                    <td className="px-4 py-3 font-medium text-[#17211A]">{crop.crop_name}</td>
                    <td className="px-4 py-3 text-[#526157]">{tCategory(crop.category)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{crop.quantity} {tUnit(crop.unit)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-[#133A20]">₹{formatINR(crop.price)}</td>
                    <td className="px-4 py-3 text-[#526157]">{tStatus(crop.availability_status)}</td>
                    <td className="px-4 py-3 font-medium text-[#17211A]">{tStatus(crop.approval_status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-[#17211A]">{t('farmer_orders_title')}</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_order_id')}</th>
                <th className="px-4 py-3 font-medium">{t('col_buyer')}</th>
                <th className="px-4 py-3 font-medium">{t('col_phone')}</th>
                <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_quantity')}</th>
                <th className="px-4 py-3 font-medium text-right">{t('col_total')}</th>
                <th className="px-4 py-3 font-medium">{t('col_payment')}</th>
                <th className="px-4 py-3 font-medium">{t('col_address')}</th>
                <th className="px-4 py-3 font-medium">{t('col_status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {myOrders.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-6 text-center text-[#526157]">{t('farmer_no_orders')}</td></tr>
              ) : (
                myOrders.map((ord) => {
                  const buyer = state.buyers.find((b) => b.buyer_id === ord.buyer_id);
                  const bUser = state.users.find((u) => u.user_id === buyer?.user_id);
                  const crop = state.crops.find((c) => c.crop_id === ord.crop_id);
                  return (
                    <tr key={ord.order_id} className="hover:bg-[#F8FAF7]">
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">#{ord.order_id}</td>
                      <td className="px-4 py-3 font-medium text-[#17211A]">{bUser?.name ?? 'Buyer'}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">
                        {bUser?.phone ? <a href={`tel:${bUser.phone}`} className="text-[#1E5631] hover:underline">{bUser.phone}</a> : '—'}
                      </td>
                      <td className="px-4 py-3 text-[#526157]">{crop?.crop_name ?? 'Crop'}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{ord.quantity} {tUnit(ord.unit)}</td>
                      <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-[#133A20]">₹{formatINR(ord.total_amount)}</td>
                      <td className="px-4 py-3 text-xs text-[#526157]">
                        {ord.payment_method === 'cod' ? t('buy_pay_cod') : t('buy_pay_upi')}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#526157] max-w-[180px]">{ord.delivery_address}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={t('col_status')}
                          value={ord.order_status}
                          onChange={(e) => updateOrderStatus(ord.order_id, e.target.value as OrderStatus)}
                          className="rounded border border-[#CBD5CD] px-2 py-1 text-xs"
                        >
                          <option value="pending">{tStatus('pending')}</option>
                          <option value="confirmed">{tStatus('confirmed')}</option>
                          <option value="completed">{tStatus('completed')}</option>
                          <option value="cancelled">{tStatus('cancelled')}</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-[#17211A]">{t('farmer_enq_title')}</h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
              <tr>
                <th className="px-4 py-3 font-medium">{t('col_buyer')}</th>
                <th className="px-4 py-3 font-medium">{t('col_phone')}</th>
                <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
                <th className="px-4 py-3 font-medium">{t('col_message')}</th>
                <th className="px-4 py-3 font-medium">{t('col_status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E7E1]">
              {myEnquiries.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-[#526157]">{t('farmer_no_enq')}</td></tr>
              ) : (
                myEnquiries.map((eq) => {
                  const buyer = state.buyers.find((b) => b.buyer_id === eq.buyer_id);
                  const bUser = state.users.find((u) => u.user_id === buyer?.user_id);
                  const crop = state.crops.find((c) => c.crop_id === eq.crop_id);
                  return (
                    <tr key={eq.enquiry_id}>
                      <td className="px-4 py-3 font-medium text-[#17211A]">{bUser?.name ?? 'Buyer'}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">
                        {bUser?.phone ? <a href={`tel:${bUser.phone}`} className="text-[#1E5631] hover:underline">{bUser.phone}</a> : '—'}
                      </td>
                      <td className="px-4 py-3 text-[#526157]">{crop?.crop_name ?? 'Crop'}</td>
                      <td className="px-4 py-3 text-[#526157] max-w-xs">{eq.message}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={t('col_status')}
                          value={eq.enquiry_status}
                          onChange={(e) => updateEnquiryStatus(eq.enquiry_id, e.target.value as 'new' | 'contacted' | 'closed')}
                          className="rounded border border-[#CBD5CD] px-2 py-1 text-xs"
                        >
                          <option value="new">{tStatus('new')}</option>
                          <option value="contacted">{tStatus('contacted')}</option>
                          <option value="closed">{tStatus('closed')}</option>
                        </select>
                      </td>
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

export const AddCropPage: React.FC<{ editCropId?: number; navigate: (next: PageRoute) => void }> = ({
  editCropId,
  navigate,
}) => {
  const { state, currentUser, addCrop, updateCrop } = useStore();
  const { t, tCategory, tDistrict, tUnit } = useLanguage();
  const farmer = state.farmers.find((f) => f.user_id === currentUser?.user_id);
  const existing = editCropId ? state.crops.find((c) => c.crop_id === editCropId) : undefined;

  const [form, setForm] = useState({
    crop_name: existing?.crop_name ?? '',
    category: existing?.category ?? state.categories[0]?.category_name ?? 'Rice',
    quantity: existing ? String(existing.quantity) : '',
    unit: (existing?.unit ?? 'quintal') as PriceUnit,
    price: existing ? String(existing.price) : '',
    location: existing?.location ?? `${farmer?.village ?? ''}, ${farmer?.district ?? ''}`.replace(/^, |, $/g, ''),
    district: existing?.district ?? farmer?.district ?? 'Mandya',
    description: existing?.description ?? '',
    availability_status: (existing?.availability_status ?? 'available') as AvailabilityStatus,
    image: existing?.image ?? null,
  });

  if (!currentUser || currentUser.role !== 'farmer') {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <p className="text-sm text-[#526157]">{t('farmer_access_sub')}</p>
      </div>
    );
  }

  const handleImage = (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, image: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      crop_name: form.crop_name,
      category: form.category,
      quantity: Number(form.quantity),
      unit: form.unit,
      price: Number(form.price),
      location: form.location,
      district: form.district,
      description: form.description,
      availability_status: form.availability_status,
      image: form.image,
    };
    if (existing) {
      updateCrop(existing.crop_id, payload);
    } else {
      addCrop(payload);
    }
    navigate({ name: 'manage_crops' });
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <div className="rounded-lg border border-[#E0E7E1] bg-white p-7">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">
          {existing ? t('farmer_edit_title') : t('farmer_add_title')}
        </h1>
        <p className="mt-1 text-sm text-[#526157]">{t('farmer_add_sub')}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('col_crop_name')}</label>
              <input required value={form.crop_name} onChange={(e) => setForm({ ...form, crop_name: e.target.value })} placeholder="e.g. Organic Sona Masoori Rice" className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('col_category')}</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] bg-white px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none">
                {state.categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_name}>{tCategory(cat.category_name)}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('col_quantity')}</label>
              <input type="number" step="0.01" min="0.5" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm font-mono focus:border-[#1E5631] focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('col_unit')}</label>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value as PriceUnit })} className="mt-1 w-full rounded-md border border-[#CBD5CD] bg-white px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none">
                <option value="kg">{t('prices_per', { unit: tUnit('kg') })}</option>
                <option value="quintal">{t('prices_per', { unit: tUnit('quintal') })}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('col_price_inr')}</label>
              <input type="number" step="0.01" min="1" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm font-mono focus:border-[#1E5631] focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('farmer_location')}</label>
              <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('auth_district')}</label>
              <select required value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] bg-white px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none">
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>{tDistrict(d)}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('farmer_description')}</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('farmer_upload_img')}</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImage(e.target.files?.[0])} className="mt-1 block w-full text-xs text-[#526157] file:mr-3 file:rounded-md file:border-0 file:bg-[#E6F0E8] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#133A20]" />
            {form.image && (
              <img src={form.image} alt="Uploaded crop preview" className="mt-3 h-40 w-full rounded-md object-cover border border-[#E0E7E1]" />
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="rounded-md bg-[#1E5631] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133A20] cursor-pointer">
              {existing ? t('farmer_save_changes') : t('farmer_submit_approval')}
            </button>
            <button type="button" onClick={() => navigate({ name: 'manage_crops' })} className="rounded-md border border-[#E0E7E1] px-4 py-2.5 text-sm font-medium text-[#526157] cursor-pointer">
              {t('farmer_cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ManageCropsPage: React.FC<FarmerProps> = ({ navigate }) => {
  const { state, currentUser, updateCrop, deleteCrop } = useStore();
  const { t, tCategory, tUnit, tStatus } = useLanguage();
  if (!currentUser || currentUser.role !== 'farmer') {
    return <div className="mx-auto max-w-lg px-6 py-20 text-center text-sm text-[#526157]">{t('farmer_access_req')}</div>;
  }
  const farmer = state.farmers.find((f) => f.user_id === currentUser.user_id);
  const myCrops = state.crops.filter((c) => c.farmer_id === farmer?.farmer_id);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-[#133A20]">{t('farmer_manage_title')}</h1>
        <div className="flex gap-2">
          <button type="button" onClick={() => navigate({ name: 'add_crop' })} className="rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer">{t('farmer_add_crop')}</button>
          <button type="button" onClick={() => navigate({ name: 'farmer_dashboard' })} className="rounded-md border border-[#E0E7E1] bg-white px-4 py-2 text-sm font-medium text-[#526157] cursor-pointer">{t('nav_dashboard')}</button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
            <tr>
              <th className="px-4 py-3 font-medium">{t('col_crop')}</th>
              <th className="px-4 py-3 font-medium">{t('col_category')}</th>
              <th className="px-4 py-3 font-medium text-right">{t('col_qty')}</th>
              <th className="px-4 py-3 font-medium text-right">{t('col_price')}</th>
              <th className="px-4 py-3 font-medium">{t('col_availability')}</th>
              <th className="px-4 py-3 font-medium">{t('col_approval')}</th>
              <th className="px-4 py-3 font-medium text-right">{t('col_actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E0E7E1]">
            {myCrops.map((c) => (
              <tr key={c.crop_id}>
                <td className="px-4 py-3 font-medium text-[#17211A]">{c.crop_name}</td>
                <td className="px-4 py-3 text-[#526157]">{tCategory(c.category)}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{c.quantity} {tUnit(c.unit)}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[#133A20]">₹{formatINR(c.price)}</td>
                <td className="px-4 py-3">
                  <select
                    aria-label={t('col_availability')}
                    value={c.availability_status}
                    onChange={(e) => updateCrop(c.crop_id, { availability_status: e.target.value as AvailabilityStatus })}
                    className="rounded border border-[#CBD5CD] px-2 py-1 text-xs"
                  >
                    <option value="available">{tStatus('available')}</option>
                    <option value="low_stock">{tStatus('low_stock')}</option>
                    <option value="sold">{tStatus('sold')}</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-[#526157]">{tStatus(c.approval_status)}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button type="button" onClick={() => navigate({ name: 'add_crop', editCropId: c.crop_id })} className="mr-2 inline-flex items-center gap-1 rounded border border-[#E0E7E1] px-2.5 py-1 text-xs font-medium text-[#17211A] hover:bg-[#F2F7F3] cursor-pointer">
                    <Edit3 className="h-3.5 w-3.5" />
                    {t('farmer_edit')}
                  </button>
                  <button type="button" onClick={() => deleteCrop(c.crop_id)} className="inline-flex items-center gap-1 rounded border border-[#F2C6C2] bg-[#FDF2F1] px-2.5 py-1 text-xs font-medium text-[#9E2A22] hover:bg-[#FCE3E1] cursor-pointer">
                    <Trash2 className="h-3.5 w-3.5" />
                    {t('farmer_delete')}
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

export const FarmerProfilePage: React.FC<FarmerProps> = ({ navigate }) => {
  const { state, currentUser, updateFarmerProfile } = useStore();
  const { t, tDistrict } = useLanguage();
  const farmer = state.farmers.find((f) => f.user_id === currentUser?.user_id);
  const [form, setForm] = useState({
    phone: currentUser?.phone ?? '',
    address: currentUser?.address ?? '',
    village: farmer?.village ?? '',
    district: farmer?.district ?? 'Mandya',
    state: farmer?.state ?? 'Karnataka',
  });

  if (!currentUser || currentUser.role !== 'farmer') {
    return <div className="mx-auto max-w-lg px-6 py-20 text-center text-sm text-[#526157]">{t('farmer_access_req')}</div>;
  }

  return (
    <div className="mx-auto max-w-lg px-6 py-12">
      <div className="rounded-lg border border-[#E0E7E1] bg-white p-7">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">{t('farmer_profile_title')}</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateFarmerProfile(form);
            navigate({ name: 'farmer_dashboard' });
          }}
          className="mt-5 space-y-4"
        >
          <div><label className="block text-xs font-semibold">{t('col_phone')}</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-semibold">{t('auth_address')}</label><input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-semibold">{t('auth_village')}</label><input required value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm" /></div>
          <div>
            <label className="block text-xs font-semibold">{t('auth_district')}</label>
            <select
              required
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value, state: DISTRICT_STATE_MAP[e.target.value] ?? form.state })}
              className="mt-1 w-full rounded-md border border-[#CBD5CD] bg-white px-3 py-2 text-sm"
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>{tDistrict(d)}</option>
              ))}
            </select>
          </div>
          <div><label className="block text-xs font-semibold">{t('auth_state')}</label><input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm" /></div>
          <button type="submit" className="w-full rounded-md bg-[#1E5631] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer">{t('farmer_save_profile')}</button>
        </form>
      </div>
    </div>
  );
};
