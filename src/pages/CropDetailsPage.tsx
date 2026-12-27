import React from 'react';
import { ArrowLeft, Phone, MessageCircle, Mail, ShoppingBag } from 'lucide-react';
import type { PageRoute } from '../types';
import { formatINR, formatWhatsAppUrl, useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CropVisual } from '../components/CropVisual';

interface CropDetailsPageProps {
  cropId: number;
  navigate: (next: PageRoute) => void;
}

export const CropDetailsPage: React.FC<CropDetailsPageProps> = ({ cropId, navigate }) => {
  const { state } = useStore();
  const { t, tCategory, tDistrict, tUnit, tStatus } = useLanguage();
  const crop = state.crops.find((c) => c.crop_id === cropId);

  if (!crop) {
    return (
      <div className="mx-auto max-w-[1200px] px-6 py-20 text-center">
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

  const farmer = state.farmers.find((f) => f.farmer_id === crop.farmer_id);
  const farmerUser = state.users.find((u) => u.user_id === farmer?.user_id);
  const soldOut = crop.availability_status === 'sold' || crop.quantity <= 0;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12">
      <button
        type="button"
        onClick={() => navigate({ name: 'explore' })}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#526157] hover:text-[#133A20] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('details_back')}
      </button>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start">
        <div className="space-y-3">
          <div className="overflow-hidden rounded-lg border border-[#E0E7E1] bg-white">
            <CropVisual
              src={crop.image}
              category={crop.category}
              alt={crop.crop_name}
              className="w-full aspect-[4/3]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={soldOut}
              onClick={() => navigate({ name: 'buy_crop', cropId: crop.crop_id })}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1E5631] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#133A20] disabled:cursor-not-allowed disabled:bg-[#9BA89E] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              {soldOut ? t('status_sold') : t('btn_buy_now')}
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'contact_farmer', cropId: crop.crop_id })}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-[#1E5631] bg-white px-4 py-3 text-sm font-semibold text-[#1E5631] transition-colors hover:bg-[#F2F7F3] cursor-pointer"
            >
              <Mail className="h-4 w-4" />
              {t('details_enquiry')}
            </button>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-[#526157]">
            {tCategory(crop.category)} · {crop.location} · {t('details_listed', { date: crop.created_at })}
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#133A20] sm:text-4xl">
            {crop.crop_name}
          </h1>
          <div className="mt-4 font-mono text-2xl font-medium tabular-nums text-[#133A20]">
            ₹{formatINR(crop.price)}{' '}
            <span className="font-sans text-sm font-normal text-[#526157]">
              {t('details_per_unit', { unit: tUnit(crop.unit) })}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#526157]">
            {crop.description || 'Direct harvest listing published through FarmerConnect.'}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[#E0E7E1] py-5 text-sm">
            <div>
              <dt className="text-xs text-[#526157]">{t('details_avail_qty')}</dt>
              <dd className="mt-0.5 font-mono font-medium tabular-nums text-[#17211A]">
                {crop.quantity} {tUnit(crop.unit)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#526157]">{t('details_avail_status')}</dt>
              <dd className="mt-0.5 font-medium text-[#1E5631]">
                {tStatus(crop.availability_status)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#526157]">{t('details_district_state')}</dt>
              <dd className="mt-0.5 font-medium text-[#17211A]">
                {tDistrict(farmer?.district ?? crop.district)}, {farmer?.state ?? 'India'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#526157]">{t('details_approval_status')}</dt>
              <dd className="mt-0.5 font-medium text-[#17211A]">
                {tStatus(crop.approval_status)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 rounded-lg border border-[#E0E7E1] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#17211A]">{t('details_direct_contact')}</h2>
            <p className="mt-2 text-sm text-[#526157]">
              <strong className="text-[#17211A]">{farmerUser?.name ?? 'Local Farmer'}</strong><br />
              {farmer?.village}, {tDistrict(farmer?.district ?? crop.district)}, {farmer?.state}<br />
              <span className="font-mono tabular-nums">{farmerUser?.phone}</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {farmerUser?.phone && (
                <a
                  href={`tel:${farmerUser.phone}`}
                  className="inline-flex items-center gap-2 rounded-md bg-[#1E5631] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#133A20]"
                >
                  <Phone className="h-4 w-4" />
                  {t('details_call')}
                </a>
              )}
              {farmerUser?.phone && (
                <a
                  href={formatWhatsAppUrl(farmerUser.phone, crop.crop_name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-[#E7D89E] bg-[#FAF4DC] px-4 py-2.5 text-sm font-semibold text-[#7B5D0B] hover:bg-[#F1E3A8]"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t('details_whatsapp')}
                </a>
              )}
              <button
                type="button"
                onClick={() => navigate({ name: 'contact_farmer', cropId: crop.crop_id })}
                className="inline-flex items-center gap-2 rounded-md border border-[#1E5631] px-4 py-2.5 text-sm font-semibold text-[#1E5631] hover:bg-[#F2F7F3] cursor-pointer"
              >
                <Mail className="h-4 w-4" />
                {t('details_enquiry')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
