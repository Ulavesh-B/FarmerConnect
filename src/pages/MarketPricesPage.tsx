import React, { useMemo, useState } from 'react';
import type { PageRoute } from '../types';
import { DISTRICTS } from '../data/seedData';
import { formatINR, useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

export const MarketPricesPage: React.FC<{ navigate: (next: PageRoute) => void }> = ({ navigate }) => {
  const { state, currentUser } = useStore();
  const { t, tDistrict, tUnit } = useLanguage();
  const [districtFilter, setDistrictFilter] = useState('');
  const [query, setQuery] = useState('');

  const districts = useMemo(() => {
    const set = new Set<string>(DISTRICTS);
    state.marketPrices.forEach((p) => set.add(p.district));
    return Array.from(set).sort();
  }, [state.marketPrices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.marketPrices.filter((p) => {
      if (districtFilter && p.district !== districtFilter) return false;
      if (
        q &&
        !p.crop_name.toLowerCase().includes(q) &&
        !p.market_name.toLowerCase().includes(q) &&
        !p.district.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [districtFilter, query, state.marketPrices]);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#133A20]">{t('prices_title')}</h1>
          <p className="mt-1 text-sm text-[#526157]">{t('prices_subtitle')}</p>
        </div>
        {currentUser?.role === 'admin' && (
          <button
            type="button"
            onClick={() => navigate({ name: 'admin_dashboard' })}
            className="rounded-md bg-[#1E5631] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
          >
            {t('prices_update_admin')}
          </button>
        )}
      </div>

      <div className="mt-5 rounded-md border border-[#E7D89E] bg-[#FAF4DC] px-4 py-3 text-xs text-[#7B5D0B]">
        {t('prices_notice')}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('prices_search')}
          className="flex-1 rounded-md border border-[#CBD5CD] bg-white px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
        />
        <select
          aria-label={t('col_district')}
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="rounded-md border border-[#CBD5CD] bg-white px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
        >
          <option value="">{t('explore_all_districts')}</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {tDistrict(d)}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border border-[#E0E7E1] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E0E7E1] bg-[#F8FAF7] text-xs text-[#526157]">
            <tr>
              <th className="px-4 py-3 font-medium">{t('col_crop_name')}</th>
              <th className="px-4 py-3 font-medium">{t('col_market_name')}</th>
              <th className="px-4 py-3 font-medium">{t('col_district')}</th>
              <th className="px-4 py-3 font-medium text-right">{t('col_price_inr')}</th>
              <th className="px-4 py-3 font-medium">{t('col_unit')}</th>
              <th className="px-4 py-3 font-medium">{t('col_last_updated')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E0E7E1]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#526157]">
                  {t('prices_empty')}
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.price_id} className="hover:bg-[#F8FAF7]">
                  <td className="px-4 py-3 font-medium text-[#17211A]">{row.crop_name}</td>
                  <td className="px-4 py-3 text-[#526157]">{row.market_name}</td>
                  <td className="px-4 py-3 text-[#526157]">{tDistrict(row.district)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-[#133A20]">
                    ₹{formatINR(row.price)}
                  </td>
                  <td className="px-4 py-3 text-[#526157]">{t('prices_per', { unit: tUnit(row.unit) })}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#526157]">{row.date}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
