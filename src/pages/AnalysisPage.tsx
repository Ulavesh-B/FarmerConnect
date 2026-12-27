import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

export const AnalysisPage: React.FC = () => {
  const { state } = useStore();
  const { lang, t, tCategory, tDistrict } = useLanguage();
  const availRef = useRef<HTMLCanvasElement | null>(null);
  const demandRef = useRef<HTMLCanvasElement | null>(null);
  const priceRef = useRef<HTMLCanvasElement | null>(null);
  const districtRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const approved = state.crops.filter((c) => c.approval_status === 'approved');
    const charts: Chart[] = [];

    // 1. Crop availability bar chart (by category)
    const catCounts: Record<string, number> = {};
    approved.forEach((c) => {
      catCounts[c.category] = (catCounts[c.category] ?? 0) + 1;
    });
    if (availRef.current) {
      charts.push(
        new Chart(availRef.current, {
          type: 'bar',
          data: {
            labels: Object.keys(catCounts).map((k) => tCategory(k)),
            datasets: [
              {
                label: t('home_kpi_crops'),
                data: Object.values(catCounts),
                backgroundColor: '#1E5631',
                borderRadius: 4,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
          },
        })
      );
    }

    // 2. Most demanded crops pie chart
    if (demandRef.current) {
      charts.push(
        new Chart(demandRef.current, {
          type: 'pie',
          data: {
            labels: ['Rice', 'Tomato', 'Onion', 'Wheat', 'Cotton'].map((k) => tCategory(k)),
            datasets: [
              {
                data: [30, 24, 20, 16, 10],
                backgroundColor: ['#133A20', '#286E40', '#4F9A66', '#C9A227', '#8EB897'],
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
          },
        })
      );
    }

    // 3. Crop price comparison chart (INR / quintal sample comparison)
    const quintalRows = state.marketPrices.filter((p) => p.unit === 'quintal').slice(0, 7);
    if (priceRef.current) {
      charts.push(
        new Chart(priceRef.current, {
          type: 'bar',
          data: {
            labels: quintalRows.map((p) => p.crop_name),
            datasets: [
              {
                label: t('col_price_inr'),
                data: quintalRows.map((p) => p.price),
                backgroundColor: '#9C7812',
                borderRadius: 4,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } },
          },
        })
      );
    }

    // 4. District-wise crop availability
    const distCounts: Record<string, number> = {};
    approved.forEach((c) => {
      distCounts[c.district] = (distCounts[c.district] ?? 0) + 1;
    });
    if (districtRef.current) {
      charts.push(
        new Chart(districtRef.current, {
          type: 'bar',
          data: {
            labels: Object.keys(distCounts).map((k) => tDistrict(k)),
            datasets: [
              {
                label: t('col_district'),
                data: Object.values(distCounts),
                backgroundColor: '#286E40',
                borderRadius: 4,
              },
            ],
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } },
          },
        })
      );
    }

    return () => {
      charts.forEach((ch) => ch.destroy());
    };
  }, [lang, state.crops, state.marketPrices, t, tCategory, tDistrict]);

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12">
      <h1 className="font-display text-3xl font-bold text-[#133A20]">{t('analysis_title')}</h1>
      <p className="mt-1 text-sm text-[#526157]">{t('analysis_subtitle')}</p>

      <div className="mt-5 rounded-md border border-[#E7D89E] bg-[#FAF4DC] px-4 py-3 text-xs text-[#7B5D0B]">
        {t('analysis_notice')}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#17211A]">{t('analysis_c1_title')}</h2>
          <p className="mt-1 text-xs text-[#526157]">{t('analysis_c1_sub')}</p>
          <div className="mt-4 h-72">
            <canvas ref={availRef} />
          </div>
        </div>

        <div className="rounded-lg border border-[#E0E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#17211A]">{t('analysis_c2_title')}</h2>
          <p className="mt-1 text-xs text-[#526157]">{t('analysis_c2_sub')}</p>
          <div className="mt-4 h-72">
            <canvas ref={demandRef} />
          </div>
        </div>

        <div className="rounded-lg border border-[#E0E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#17211A]">{t('analysis_c3_title')}</h2>
          <p className="mt-1 text-xs text-[#526157]">{t('analysis_c3_sub')}</p>
          <div className="mt-4 h-72">
            <canvas ref={priceRef} />
          </div>
        </div>

        <div className="rounded-lg border border-[#E0E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#17211A]">{t('analysis_c4_title')}</h2>
          <p className="mt-1 text-xs text-[#526157]">{t('analysis_c4_sub')}</p>
          <div className="mt-4 h-72">
            <canvas ref={districtRef} />
          </div>
        </div>
      </div>
    </div>
  );
};
