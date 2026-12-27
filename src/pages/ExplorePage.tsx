import React, { useMemo, useState } from 'react';
import { Search, Scale, X, MapPin, Phone, MessageCircle, ShoppingBag, Mail } from 'lucide-react';
import type { PageRoute } from '../types';
import { DISTRICTS } from '../data/seedData';
import { formatINR, formatWhatsAppUrl, useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CropVisual } from '../components/CropVisual';

interface ExplorePageProps {
  initialCategory?: string;
  initialTab?: 'crops' | 'farmers';
  navigate: (next: PageRoute) => void;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({
  initialCategory = '',
  initialTab = 'crops',
  navigate,
}) => {
  const { state, compareIds, toggleCompare, clearCompare } = useStore();
  const { t, tCategory, tDistrict, tUnit, tStatus } = useLanguage();
  const [tab, setTab] = useState<'crops' | 'farmers'>(initialTab);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [district, setDistrict] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'price_asc' | 'price_desc'>('latest');

  const approvedCrops = useMemo(
    () => state.crops.filter((c) => c.approval_status === 'approved'),
    [state.crops]
  );

  const allDistricts = useMemo(() => {
    const set = new Set<string>(DISTRICTS);
    approvedCrops.forEach((c) => set.add(c.district));
    state.farmers.forEach((f) => set.add(f.district));
    return Array.from(set).sort();
  }, [approvedCrops, state.farmers]);

  const filteredCrops = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = approvedCrops.filter((c) => {
      if (category && c.category !== category) return false;
      if (district && c.district !== district) return false;
      if (
        q &&
        !c.crop_name.toLowerCase().includes(q) &&
        !c.description.toLowerCase().includes(q) &&
        !c.district.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [approvedCrops, category, district, query, sortBy]);

  const farmersDirectory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.farmers
      .map((f) => {
        const user = state.users.find((u) => u.user_id === f.user_id);
        const crops = approvedCrops.filter((c) => c.farmer_id === f.farmer_id);
        return { ...f, user, crops };
      })
      .filter((f) => {
        if (district && f.district !== district) return false;
        if (
          q &&
          !(f.user?.name ?? '').toLowerCase().includes(q) &&
          !f.village.toLowerCase().includes(q) &&
          !f.district.toLowerCase().includes(q) &&
          !f.state.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
  }, [approvedCrops, district, query, state.farmers, state.users]);

  const compareCrops = approvedCrops.filter((c) => compareIds.includes(c.crop_id));

  const getFarmer = (farmerId: number) => {
    const f = state.farmers.find((item) => item.farmer_id === farmerId);
    const u = state.users.find((item) => item.user_id === f?.user_id);
    return { name: u?.name ?? 'Local Grower', phone: u?.phone ?? '' };
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#133A20]">
            {tab === 'crops' ? t('explore_title') : t('explore_tab_farmers')}
          </h1>
          <p className="mt-1 text-sm text-[#526157]">
            {tab === 'crops' ? t('explore_subtitle') : t('explore_farmers_subtitle')}
          </p>
        </div>
        <div className="text-xs text-[#526157] tabular-nums">
          {tab === 'crops'
            ? t('explore_showing', { shown: filteredCrops.length, total: approvedCrops.length })
            : t('explore_showing_farmers', { shown: farmersDirectory.length, total: state.farmers.length })}
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="mt-5 inline-flex gap-1 rounded-md bg-[#E6F0E8] p-1">
        <button
          type="button"
          onClick={() => setTab('crops')}
          className={`rounded px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            tab === 'crops' ? 'bg-white text-[#133A20] shadow-xs' : 'text-[#526157] hover:text-[#133A20]'
          }`}
        >
          {t('explore_tab_crops')} ({approvedCrops.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('farmers')}
          className={`rounded px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            tab === 'farmers' ? 'bg-white text-[#133A20] shadow-xs' : 'text-[#526157] hover:text-[#133A20]'
          }`}
        >
          {t('explore_tab_farmers')} ({state.farmers.length})
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-[#E0E7E1] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="relative lg:col-span-2">
          <span className="sr-only">{t('explore_title')}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526157]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tab === 'crops' ? t('explore_search_placeholder') : t('explore_farmer_search')}
            className="w-full rounded-md border border-[#CBD5CD] bg-[#F8FAF7] py-2 pl-9 pr-3 text-sm focus:border-[#1E5631] focus:outline-none focus:ring-2 focus:ring-[#1E5631]/20"
          />
        </label>

        {tab === 'crops' && (
          <select
            aria-label={t('col_category')}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-md border border-[#CBD5CD] bg-[#F8FAF7] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
          >
            <option value="">{t('explore_all_categories')}</option>
            {state.categories.map((cat) => (
              <option key={cat.category_id} value={cat.category_name}>
                {tCategory(cat.category_name)}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label={t('col_district')}
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="rounded-md border border-[#CBD5CD] bg-[#F8FAF7] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
        >
          <option value="">{t('explore_all_districts')}</option>
          {allDistricts.map((d) => (
            <option key={d} value={d}>
              {tDistrict(d)}
            </option>
          ))}
        </select>

        {tab === 'crops' && (
          <select
            aria-label={t('explore_sort_latest')}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latest' | 'price_asc' | 'price_desc')}
            className="rounded-md border border-[#CBD5CD] bg-[#F8FAF7] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
          >
            <option value="latest">{t('explore_sort_latest')}</option>
            <option value="price_asc">{t('explore_sort_asc')}</option>
            <option value="price_desc">{t('explore_sort_desc')}</option>
          </select>
        )}
      </div>

      {/* Registered Farmers Directory View */}
      {tab === 'farmers' ? (
        farmersDirectory.length === 0 ? (
          <div className="mt-10 rounded-lg border border-[#E0E7E1] bg-white p-12 text-center">
            <h2 className="text-base font-semibold text-[#17211A]">{t('explore_no_farmers')}</h2>
            <p className="mt-1 text-sm text-[#526157]">{t('explore_no_match_sub')}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setDistrict('');
              }}
              className="mt-4 rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {t('explore_reset_filters')}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {farmersDirectory.map((f) => (
              <article
                key={f.farmer_id}
                className="flex flex-col rounded-lg border border-[#E0E7E1] bg-white p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-[#17211A]">
                      {f.user?.name ?? 'Farmer'}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#526157]">
                      <MapPin className="h-3.5 w-3.5 text-[#1E5631]" />
                      {f.village}, {tDistrict(f.district)}, {f.state}
                    </p>
                  </div>
                  <span className="rounded bg-[#E6F0E8] px-2 py-0.5 text-xs font-semibold text-[#133A20] whitespace-nowrap">
                    {f.crops.length} {t('col_crop')}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-[#E0E7E1]/80 py-3 text-xs">
                  <div>
                    <dt className="text-[#526157]">{t('explore_farm_size')}</dt>
                    <dd className="mt-0.5 font-mono font-medium text-[#17211A]">
                      {f.farm_size_acres ? `${f.farm_size_acres} ${t('home_acres')}` : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#526157]">{t('explore_joined')}</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-[#17211A]">
                      {f.user?.created_at ?? '—'}
                    </dd>
                  </div>
                </dl>

                {f.crops.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {f.crops.slice(0, 3).map((c) => (
                      <button
                        key={c.crop_id}
                        type="button"
                        onClick={() => navigate({ name: 'crop_details', cropId: c.crop_id })}
                        className="rounded border border-[#E0E7E1] bg-[#F8FAF7] px-2 py-1 text-[11px] font-medium text-[#133A20] hover:border-[#1E5631] cursor-pointer"
                      >
                        {tCategory(c.category)} · ₹{formatINR(c.price)}/{tUnit(c.unit)}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-4 flex items-center gap-2">
                  {f.user?.phone && (
                    <a
                      href={`tel:${f.user.phone}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#1E5631] px-3 py-2 text-xs font-semibold text-white hover:bg-[#133A20]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {t('explore_btn_call')}
                    </a>
                  )}
                  {f.user?.phone && (
                    <a
                      href={formatWhatsAppUrl(f.user.phone, f.crops[0]?.crop_name ?? 'crops')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#E7D89E] bg-[#FAF4DC] px-3 py-2 text-xs font-semibold text-[#7B5D0B] hover:bg-[#F1E3A8]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {t('explore_btn_whatsapp')}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
        <>
          {/* Comparison Panel */}
          {compareCrops.length > 0 && (
            <section className="mt-6 rounded-lg border border-[#E7D89E] bg-[#FAF4DC] p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#133A20]">
                  <Scale className="h-4 w-4" />
                  {t('explore_comparing', { count: compareCrops.length })}
                </div>
                <button
                  type="button"
                  onClick={clearCompare}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#7B5D0B] hover:underline cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  {t('explore_clear_all')}
                </button>
              </div>
              <div className="mt-4 overflow-x-auto rounded-md border border-[#E7D89E] bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">{t('col_crop')}</th>
                      <th className="px-4 py-2.5 font-medium">{t('col_category')}</th>
                      <th className="px-4 py-2.5 font-medium text-right">{t('col_price')}</th>
                      <th className="px-4 py-2.5 font-medium text-right">{t('col_quantity')}</th>
                      <th className="px-4 py-2.5 font-medium">{t('col_district')}</th>
                      <th className="px-4 py-2.5 font-medium">{t('col_farmer')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E0E7E1]">
                    {compareCrops.map((c) => (
                      <tr key={c.crop_id}>
                        <td className="px-4 py-2.5 font-medium text-[#17211A]">{c.crop_name}</td>
                        <td className="px-4 py-2.5 text-[#526157]">{tCategory(c.category)}</td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#133A20]">
                          ₹{formatINR(c.price)}/{tUnit(c.unit)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          {c.quantity} {tUnit(c.unit)}
                        </td>
                        <td className="px-4 py-2.5 text-[#526157]">{tDistrict(c.district)}</td>
                        <td className="px-4 py-2.5 text-[#526157]">{getFarmer(c.farmer_id).name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Crops Grid */}
          {filteredCrops.length === 0 ? (
            <div className="mt-10 rounded-lg border border-[#E0E7E1] bg-white p-12 text-center">
              <h2 className="text-base font-semibold text-[#17211A]">{t('explore_no_match')}</h2>
              <p className="mt-1 text-sm text-[#526157]">{t('explore_no_match_sub')}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('');
                  setDistrict('');
                }}
                className="mt-4 rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                {t('explore_reset_filters')}
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCrops.map((crop) => {
                const farmer = getFarmer(crop.farmer_id);
                const compared = compareIds.includes(crop.crop_id);
                const soldOut = crop.availability_status === 'sold' || crop.quantity <= 0;
                return (
                  <article key={crop.crop_id} className="group flex flex-col overflow-hidden rounded-lg border border-[#E0E7E1] bg-white">
                    <button
                      type="button"
                      onClick={() => navigate({ name: 'crop_details', cropId: crop.crop_id })}
                      className="text-left cursor-pointer"
                    >
                      <CropVisual src={crop.image} category={crop.category} alt={crop.crop_name} />
                    </button>
                    <div className="grid grid-cols-2 gap-2 border-b border-[#E0E7E1] bg-[#F8FAF7] px-3 py-2.5">
                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => navigate({ name: 'buy_crop', cropId: crop.crop_id })}
                        className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#1E5631] px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#133A20] disabled:cursor-not-allowed disabled:bg-[#9BA89E] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{soldOut ? t('status_sold') : t('btn_buy_now')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'contact_farmer', cropId: crop.crop_id })}
                        className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#1E5631] bg-white px-2.5 py-2 text-xs font-semibold text-[#1E5631] transition-colors hover:bg-[#E6F0E8] cursor-pointer"
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{t('btn_enquiry')}</span>
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="text-xs text-[#526157]">
                        {tCategory(crop.category)} · {tDistrict(crop.district)} · {tStatus(crop.availability_status)}
                      </div>
                      <h2 className="mt-1.5 text-base font-semibold text-[#17211A]">
                        <button
                          type="button"
                          onClick={() => navigate({ name: 'crop_details', cropId: crop.crop_id })}
                          className="text-left hover:text-[#1E5631] cursor-pointer"
                        >
                          {crop.crop_name}
                        </button>
                      </h2>
                      <div className="mt-2 font-mono text-base font-medium tabular-nums text-[#133A20]">
                        ₹{formatINR(crop.price)} / {tUnit(crop.unit)}
                      </div>
                      <div className="mt-1 text-xs text-[#526157] tabular-nums">
                        {crop.quantity} {tUnit(crop.unit)} · {farmer.name}
                      </div>

                      <div className="mt-auto pt-4 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate({ name: 'crop_details', cropId: crop.crop_id })}
                          className="flex-1 rounded-md border border-[#E0E7E1] bg-[#F8FAF7] px-3 py-2 text-xs font-semibold text-[#17211A] whitespace-nowrap hover:border-[#1E5631] cursor-pointer"
                        >
                          {t('explore_btn_details')}
                        </button>
                        <a
                          href={formatWhatsAppUrl(farmer.phone, crop.crop_name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md border border-[#E7D89E] bg-[#FAF4DC] px-3 py-2 text-xs font-semibold text-[#7B5D0B] whitespace-nowrap hover:bg-[#F1E3A8]"
                        >
                          {t('explore_btn_whatsapp')}
                        </a>
                        <button
                          type="button"
                          onClick={() => toggleCompare(crop.crop_id)}
                          aria-label={compared ? t('explore_remove_compare') : t('explore_add_compare')}
                          title={compared ? t('explore_remove_compare') : t('explore_add_compare')}
                          className={`rounded-md border p-2 transition-colors cursor-pointer ${
                            compared
                              ? 'border-[#1E5631] bg-[#E6F0E8] text-[#133A20]'
                              : 'border-[#E0E7E1] bg-white text-[#526157] hover:border-[#1E5631]'
                          }`}
                        >
                          <Scale className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
