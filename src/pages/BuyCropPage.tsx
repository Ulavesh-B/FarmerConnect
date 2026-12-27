import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, ShoppingBag } from 'lucide-react';
import type { Order, PageRoute, PaymentMethod } from '../types';
import { formatINR, useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CropVisual } from '../components/CropVisual';

interface BuyCropPageProps {
  cropId: number;
  navigate: (next: PageRoute) => void;
}

export const BuyCropPage: React.FC<BuyCropPageProps> = ({ cropId, navigate }) => {
  const { state, currentUser, login, lastEmail, placeOrder } = useStore();
  const { t, tCategory, tDistrict, tUnit, tStatus } = useLanguage();

  const crop = state.crops.find((c) => c.crop_id === cropId);
  const farmer = state.farmers.find((f) => f.farmer_id === crop?.farmer_id);
  const farmerUser = state.users.find((u) => u.user_id === farmer?.user_id);

  const [quantity, setQuantity] = useState('1');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [loginEmail, setLoginEmail] = useState(lastEmail ?? '');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  if (!crop) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">{t('details_not_found')}</h1>
        <button
          type="button"
          onClick={() => navigate({ name: 'explore' })}
          className="mt-4 rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          {t('details_back')}
        </button>
      </div>
    );
  }

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-lg px-6 py-14">
        <div className="rounded-lg border border-[#B7DFC2] bg-white p-7 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E6F4EA] text-[#1E5631]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#133A20]">
            {t('buy_order_confirmed')}
          </h1>
          <p className="mt-2 text-sm text-[#526157]">
            {t('buy_order_confirmed_sub', { id: confirmedOrder.order_id })}
          </p>

          <dl className="mt-6 space-y-2 rounded-md bg-[#F8FAF7] p-4 text-left text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-[#526157]">{t('col_crop')}</dt>
              <dd className="font-medium text-[#17211A]">{crop.crop_name}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#526157]">{t('col_quantity')}</dt>
              <dd className="font-mono tabular-nums text-[#17211A]">
                {confirmedOrder.quantity} {tUnit(confirmedOrder.unit)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#526157]">{t('buy_total_amount')}</dt>
              <dd className="font-mono font-semibold tabular-nums text-[#133A20]">
                ₹{formatINR(confirmedOrder.total_amount)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#526157]">{t('buy_payment_method')}</dt>
              <dd className="text-[#17211A]">
                {confirmedOrder.payment_method === 'cod' ? t('buy_pay_cod') : t('buy_pay_upi')}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#526157]">{t('col_status')}</dt>
              <dd className="font-medium text-[#1E5631]">{tStatus(confirmedOrder.order_status)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ name: 'buyer_dashboard' })}
              className="rounded-md bg-[#1E5631] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133A20] cursor-pointer"
            >
              {t('buy_view_my_orders')}
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'explore' })}
              className="rounded-md border border-[#E0E7E1] px-4 py-2.5 text-sm font-medium text-[#526157] hover:text-[#17211A] cursor-pointer"
            >
              {t('home_browse_all')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const parsedQty = Math.max(0, Number(quantity) || 0);
  const totalAmount = Math.round(parsedQty * crop.price * 100) / 100;
  const soldOut = crop.availability_status === 'sold' || crop.quantity <= 0;

  const handleInlineLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const res = await login(loginEmail, loginPassword);
    if (!res.ok) {
      setLoginError(res.error ?? 'Sign in failed.');
      return;
    }
    if (res.user?.address && !address) {
      setAddress(res.user.address);
    }
  };

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = placeOrder({
      cropId: crop.crop_id,
      quantity: parsedQty,
      deliveryAddress: address,
      paymentMethod,
    });
    if (!res.ok || !res.order) {
      setError(res.error ?? 'Could not place order.');
      return;
    }
    setConfirmedOrder(res.order);
  };

  return (
    <div className="mx-auto max-w-[960px] px-6 py-12">
      <button
        type="button"
        onClick={() => navigate({ name: 'crop_details', cropId: crop.crop_id })}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#526157] hover:text-[#133A20] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('details_back')}
      </button>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-5 lg:items-start">
        {/* Left: Crop summary */}
        <div className="overflow-hidden rounded-lg border border-[#E0E7E1] bg-white lg:col-span-2">
          <CropVisual
            src={crop.image}
            category={crop.category}
            alt={crop.crop_name}
            className="w-full aspect-[4/3]"
          />
          <div className="p-5">
            <div className="text-xs text-[#526157]">
              {tCategory(crop.category)} · {tDistrict(crop.district)}
            </div>
            <h2 className="mt-1 text-lg font-semibold text-[#17211A]">{crop.crop_name}</h2>
            <div className="mt-2 font-mono text-lg font-medium tabular-nums text-[#133A20]">
              ₹{formatINR(crop.price)} / {tUnit(crop.unit)}
            </div>
            <p className="mt-1 text-xs text-[#526157] tabular-nums">
              {crop.quantity} {tUnit(crop.unit)} {t('home_available_suffix')} · {farmerUser?.name ?? 'Farmer'}
            </p>
            <button
              type="button"
              onClick={() => navigate({ name: 'contact_farmer', cropId: crop.crop_id })}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#1E5631] px-3 py-2 text-xs font-semibold text-[#1E5631] hover:bg-[#F2F7F3] cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              {t('buy_enquire_instead')}
            </button>
          </div>
        </div>

        {/* Right: Direct Buy Form or Inline Login */}
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-7 lg:col-span-3">
          <h1 className="font-display text-2xl font-bold text-[#133A20] flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-[#1E5631]" />
            {t('buy_page_title')}
          </h1>
          <p className="mt-1 text-sm text-[#526157]">{t('buy_page_sub')}</p>

          {!currentUser || currentUser.role !== 'buyer' ? (
            <div className="mt-5">
              <div className="rounded-md border border-[#E7D89E] bg-[#FAF4DC] px-3.5 py-2.5 text-xs text-[#7B5D0B]">
                {t('buy_signin_hint')}
              </div>

              {loginError && (
                <div className="mt-3 rounded-md border border-[#F2C6C2] bg-[#FDF2F1] px-3 py-2 text-xs text-[#9E2A22]">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleInlineLogin} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#17211A]">{t('auth_email')}</label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17211A]">{t('auth_password')}</label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder={t('auth_enter_password')}
                    className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-md bg-[#1E5631] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#133A20] cursor-pointer"
                >
                  {t('nav_signin')}
                </button>
              </form>

              <p className="mt-4 text-center text-xs text-[#526157]">
                {t('auth_new_user')}{' '}
                <button
                  type="button"
                  onClick={() => navigate({ name: 'register', role: 'buyer', returnTo: { name: 'buy_crop', cropId } })}
                  className="font-semibold text-[#1E5631] hover:underline cursor-pointer"
                >
                  {t('auth_register_once_cta')}
                </button>
              </p>
            </div>
          ) : soldOut ? (
            <div className="mt-6 rounded-md border border-[#F2C6C2] bg-[#FDF2F1] p-4 text-sm text-[#9E2A22]">
              {t('buy_sold_out')}
            </div>
          ) : (
            <form onSubmit={handleOrder} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-md border border-[#F2C6C2] bg-[#FDF2F1] px-3 py-2 text-xs text-[#9E2A22]">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#17211A]">
                  {t('buy_quantity_label', { unit: tUnit(crop.unit), max: crop.quantity })}
                </label>
                <input
                  type="number"
                  min={0.5}
                  max={crop.quantity}
                  step={crop.unit === 'kg' ? '1' : '0.5'}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm font-mono focus:border-[#1E5631] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17211A]">
                  {t('buy_delivery_address')}
                </label>
                <textarea
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t('buy_address_placeholder')}
                  className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#17211A] mb-2">
                  {t('buy_payment_method')}
                </span>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label
                    className={`flex items-center gap-2 rounded-md border p-3 text-xs font-medium cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#1E5631] bg-[#F2F7F3] text-[#133A20]'
                        : 'border-[#E0E7E1] text-[#526157]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                    />
                    {t('buy_pay_cod')}
                  </label>
                  <label
                    className={`flex items-center gap-2 rounded-md border p-3 text-xs font-medium cursor-pointer ${
                      paymentMethod === 'upi_on_delivery'
                        ? 'border-[#1E5631] bg-[#F2F7F3] text-[#133A20]'
                        : 'border-[#E0E7E1] text-[#526157]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi_on_delivery"
                      checked={paymentMethod === 'upi_on_delivery'}
                      onChange={() => setPaymentMethod('upi_on_delivery')}
                    />
                    {t('buy_pay_upi')}
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-md bg-[#F2F7F3] px-4 py-3">
                <span className="text-sm font-medium text-[#526157]">{t('buy_total_amount')}</span>
                <span className="font-mono text-xl font-semibold tabular-nums text-[#133A20]">
                  ₹{formatINR(totalAmount)}
                </span>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-[#1E5631] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133A20] cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {t('buy_confirm_order')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'contact_farmer', cropId: crop.crop_id })}
                  className="rounded-md border border-[#E0E7E1] px-4 py-2.5 text-sm font-medium text-[#526157] hover:text-[#17211A] cursor-pointer"
                >
                  {t('buy_enquire_instead')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
