import React from 'react';
import { ArrowRight, Mail, MapPin, Phone, ShoppingBag } from 'lucide-react';
import type { PageRoute } from '../types';
import { DISTRICTS, IMAGES } from '../data/seedData';
import { formatINR, useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CropVisual } from '../components/CropVisual';

interface HomePageProps {
  navigate: (next: PageRoute) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ navigate }) => {
  const { state } = useStore();
  const { t, tCategory, tDistrict, tUnit, tStatus } = useLanguage();
  const approvedCrops = state.crops.filter((c) => c.approval_status === 'approved');
  const featured = approvedCrops.slice(0, 6);

  const getFarmerName = (farmerId: number) => {
    const f = state.farmers.find((item) => item.farmer_id === farmerId);
    const u = state.users.find((item) => item.user_id === f?.user_id);
    return u?.name ?? 'Local Grower';
  };

  const featuredFarmers = state.farmers.slice(0, 6).map((f) => {
    const u = state.users.find((item) => item.user_id === f.user_id);
    const count = approvedCrops.filter((c) => c.farmer_id === f.farmer_id).length;
    return { ...f, user: u, cropCount: count };
  });

  const quickCategories = [
    'Rice',
    'Wheat',
    'Maize',
    'Cotton',
    'Tomato',
    'Onion',
    'Potato',
    'Sugarcane',
    'Pulses',
    'Fruits',
    'Vegetables',
    'Other crops',
  ];

  return (
    <div>
      {/* Hero section */}
      <section className="relative overflow-hidden bg-[#133A20]">
        <img
          src={IMAGES.hero}
          alt="Sunlit green agricultural farmland at dawn"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0E2B17]/90 via-[#133A20]/75 to-[#133A20]/40"
        />
        <div className="relative mx-auto max-w-[1200px] px-6 py-24 md:py-28">
          <p className="text-sm font-medium tracking-wide text-[#F1E3A8]">
            {t('tagline')}
          </p>
          <h1
            className="mt-3 max-w-2xl font-display text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-[3.5rem]"
            style={{ textWrap: 'balance' }}
          >
            {t('home_hero_title')}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#E7EFE9] sm:text-lg">
            {t('home_hero_subtitle')}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ name: 'explore' })}
              className="inline-flex items-center gap-2 rounded-md bg-[#FAF4DC] px-5 py-3 text-sm font-semibold text-[#133A20] whitespace-nowrap transition-colors hover:bg-[#F1E3A8] cursor-pointer"
            >
              {t('home_cta_explore')}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'login' })}
              className="inline-flex items-center rounded-md border border-white/60 bg-white/10 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap backdrop-blur-xs transition-colors hover:bg-white/20 cursor-pointer"
            >
              {t('nav_signin')}
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'register', role: 'buyer' })}
              className="inline-flex items-center rounded-md border border-white/40 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-white/15 cursor-pointer"
            >
              {t('home_cta_reg_buyer')}
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'register', role: 'farmer' })}
              className="inline-flex items-center rounded-md border border-white/40 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-white/15 cursor-pointer"
            >
              {t('home_cta_reg_farmer')}
            </button>
          </div>
        </div>
      </section>

      {/* Summary metrics strip */}
      <section className="border-b border-[#E0E7E1] bg-white">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 divide-x divide-[#E0E7E1] md:grid-cols-4">
          <button
            type="button"
            onClick={() => navigate({ name: 'explore', tab: 'farmers' })}
            className="px-6 py-7 text-left hover:bg-[#F8FAF7] transition-colors cursor-pointer"
          >
            <div className="text-xs font-medium text-[#526157]">{t('home_kpi_farmers')}</div>
            <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">
              {state.farmers.length}
            </div>
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'explore', tab: 'crops' })}
            className="px-6 py-7 text-left hover:bg-[#F8FAF7] transition-colors cursor-pointer"
          >
            <div className="text-xs font-medium text-[#526157]">{t('home_kpi_crops')}</div>
            <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">
              {approvedCrops.length}
            </div>
          </button>
          <div className="px-6 py-7 border-t border-[#E0E7E1] md:border-t-0">
            <div className="text-xs font-medium text-[#526157]">{t('home_kpi_buyers')}</div>
            <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">
              {state.buyers.length}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'market_prices' })}
            className="px-6 py-7 border-t border-[#E0E7E1] md:border-t-0 text-left hover:bg-[#F8FAF7] transition-colors cursor-pointer"
          >
            <div className="text-xs font-medium text-[#526157]">{t('home_kpi_districts')}</div>
            <div className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#133A20]">
              {DISTRICTS.length}
            </div>
          </button>
        </div>
      </section>

      {/* Featured & Latest Crop Listings */}
      <section className="mx-auto max-w-[1200px] px-6 py-16 md:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#133A20]">
              {t('home_featured_title')}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#526157]">
              {t('home_featured_subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ name: 'explore' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E5631] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('home_browse_all')}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Category filter buttons */}
        <div className="mt-7 flex flex-wrap gap-2">
          {quickCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => navigate({ name: 'explore', category: cat })}
              className="rounded-md border border-[#E0E7E1] bg-white px-3 py-1.5 text-xs font-medium text-[#526157] whitespace-nowrap transition-colors hover:border-[#1E5631] hover:text-[#133A20] cursor-pointer"
            >
              {tCategory(cat)}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((crop) => {
            const soldOut = crop.availability_status === 'sold' || crop.quantity <= 0;
            return (
              <article
                key={crop.crop_id}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#E0E7E1] bg-white transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                onClick={() => navigate({ name: 'crop_details', cropId: crop.crop_id })}
              >
                <CropVisual src={crop.image} category={crop.category} alt={crop.crop_name} />
                <div className="grid grid-cols-2 gap-2 border-b border-[#E0E7E1] bg-[#F8FAF7] px-3 py-2.5">
                  <button
                    type="button"
                    disabled={soldOut}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate({ name: 'buy_crop', cropId: crop.crop_id });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#1E5631] px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#133A20] disabled:cursor-not-allowed disabled:bg-[#9BA89E] cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{soldOut ? t('status_sold') : t('btn_buy_now')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate({ name: 'contact_farmer', cropId: crop.crop_id });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#1E5631] bg-white px-2.5 py-2 text-xs font-semibold text-[#1E5631] transition-colors hover:bg-[#E6F0E8] cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t('btn_enquiry')}</span>
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-5">
                <div className="text-xs text-[#526157]">
                  {tCategory(crop.category)} · {tDistrict(crop.district)}
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-[#17211A]">
                  {crop.crop_name}
                </h3>
                <div className="mt-2 font-mono text-base font-medium tabular-nums text-[#133A20]">
                  ₹{formatINR(crop.price)} / {tUnit(crop.unit)}
                </div>
                <div className="mt-1 text-xs text-[#526157] tabular-nums">
                  {crop.quantity} {tUnit(crop.unit)} {t('home_available_suffix')} · {getFarmerName(crop.farmer_id)}
                </div>
                <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#E0E7E1]/70 text-xs">
                  <span className="font-medium text-[#1E5631]">
                    {tStatus(crop.availability_status)}
                  </span>
                  <span className="font-semibold text-[#17211A] group-hover:text-[#1E5631]">
                    {t('home_view_details')}
                  </span>
                </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Registered Farmers Directory Preview */}
      <section className="border-t border-[#E0E7E1] bg-[#F2F7F3]/70 py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#133A20]">
                {t('home_farmers_preview_title')}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#526157]">
                {t('home_farmers_preview_subtitle')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate({ name: 'explore', tab: 'farmers' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E5631] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('home_view_all_farmers')}
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredFarmers.map((f) => (
              <div key={f.farmer_id} className="rounded-lg border border-[#E0E7E1] bg-white p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#17211A]">{f.user?.name ?? 'Farmer'}</h3>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#526157]">
                      <MapPin className="h-3.5 w-3.5 text-[#1E5631]" />
                      {f.village}, {tDistrict(f.district)}, {f.state}
                    </p>
                  </div>
                  {f.farm_size_acres && (
                    <span className="rounded bg-[#E6F0E8] px-2 py-0.5 text-xs font-medium text-[#133A20] whitespace-nowrap">
                      {f.farm_size_acres} {t('home_acres')}
                    </span>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#E0E7E1]/70 pt-3 text-xs">
                  <span className="font-mono tabular-nums text-[#526157] inline-flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {f.user?.phone}
                  </span>
                  <span className="font-medium text-[#1E5631]">
                    {f.cropCount} {t('home_active_listings')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[#E0E7E1] bg-white py-16 md:py-20">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="font-display text-3xl font-bold text-[#133A20]">
            {t('home_how_title')}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-4">
            {[
              { step: '01', title: t('home_step1_title'), body: t('home_step1_body') },
              { step: '02', title: t('home_step2_title'), body: t('home_step2_body') },
              { step: '03', title: t('home_step3_title'), body: t('home_step3_body') },
              { step: '04', title: t('home_step4_title'), body: t('home_step4_body') },
            ].map((item) => (
              <div key={item.step} className="border-t border-[#1E5631]/30 pt-5">
                <span className="font-mono text-xs font-medium text-[#7B5D0B]">{item.step}</span>
                <h3 className="mt-2 text-base font-semibold text-[#17211A]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#526157]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
