import React, { useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import type { PageRoute } from '../types';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES, type LanguageCode } from '../data/translations';

interface LayoutProps {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ route, navigate, children }) => {
  const { currentUser, toast } = useStore();
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardRoute: PageRoute =
    currentUser?.role === 'farmer'
      ? { name: 'farmer_dashboard' }
      : currentUser?.role === 'buyer'
        ? { name: 'buyer_dashboard' }
        : { name: 'admin_dashboard' };

  const navItems: { label: string; target: PageRoute; match: PageRoute['name'][] }[] = [
    { label: t('nav_explore'), target: { name: 'explore' }, match: ['explore', 'crop_details', 'contact_farmer'] },
    { label: t('nav_market_prices'), target: { name: 'market_prices' }, match: ['market_prices'] },
    { label: t('nav_analysis'), target: { name: 'analysis' }, match: ['analysis'] },
    { label: t('nav_about'), target: { name: 'about' }, match: ['about'] },
    { label: t('nav_contact'), target: { name: 'contact' }, match: ['contact'] },
  ];

  const go = (target: PageRoute) => {
    setMobileOpen(false);
    navigate(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF7] text-[#17211A]">
      <header className="sticky top-0 z-30 border-b border-[#E0E7E1] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-6">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => go({ name: 'home' })}
            className="font-display text-xl font-bold tracking-tight text-[#133A20] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5631]"
          >
            {t('brand_name')}
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active = item.match.includes(route.name);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => go(item.target)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 border-b ${
                    active
                      ? 'text-[#133A20] border-[#1E5631]'
                      : 'text-[#526157] border-transparent hover:text-[#133A20] hover:border-[#1E5631]/40'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Selector + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <label className="relative inline-flex items-center">
              <span className="sr-only">{t('nav_language')}</span>
              <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#1E5631]" />
              <select
                aria-label={t('nav_language')}
                value={lang}
                onChange={(e) => setLang(e.target.value as LanguageCode)}
                className="rounded-md border border-[#CBD5CD] bg-[#F8FAF7] py-1.5 pl-8 pr-2.5 text-xs font-semibold text-[#133A20] transition-colors hover:border-[#1E5631] focus:border-[#1E5631] focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => go(currentUser ? dashboardRoute : { name: 'login' })}
              className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#133A20] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5631]"
            >
              {currentUser ? t('nav_dashboard') : t('nav_signin')}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={t('nav_toggle_menu')}
              className="inline-flex lg:hidden items-center justify-center rounded-md border border-[#E0E7E1] p-2 text-[#17211A] hover:bg-[#F2F7F3] cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E0E7E1] bg-white px-6 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => go(item.target)}
                className="block w-full py-2 text-left text-sm font-medium text-[#17211A] hover:text-[#1E5631]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => go(currentUser ? dashboardRoute : { name: 'login' })}
              className="mt-2 w-full rounded-md bg-[#1E5631] px-4 py-2.5 text-sm font-semibold text-white"
            >
              {currentUser ? t('nav_dashboard') : t('nav_signin')}
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 rounded-md border border-[#133A20]/20 bg-[#133A20] px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      <footer className="border-t border-[#E0E7E1] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="md:col-span-1">
              <div className="font-display text-lg font-bold text-[#133A20]">{t('brand_name')}</div>
              <p className="mt-2 text-sm text-[#526157] leading-relaxed">
                {t('footer_desc')}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#17211A]">{t('footer_marketplace')}</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#526157]">
                <li><button type="button" onClick={() => go({ name: 'explore' })} className="hover:text-[#133A20] cursor-pointer">{t('footer_explore')}</button></li>
                <li><button type="button" onClick={() => go({ name: 'market_prices' })} className="hover:text-[#133A20] cursor-pointer">{t('footer_market_info')}</button></li>
                <li><button type="button" onClick={() => go({ name: 'analysis' })} className="hover:text-[#133A20] cursor-pointer">{t('footer_analysis')}</button></li>
                <li><button type="button" onClick={() => go({ name: 'about' })} className="hover:text-[#133A20] cursor-pointer">{t('footer_about_proj')}</button></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#17211A]">{t('footer_accounts')}</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#526157]">
                <li><button type="button" onClick={() => go({ name: 'register', role: 'farmer' })} className="hover:text-[#133A20] cursor-pointer">{t('footer_reg_farmer')}</button></li>
                <li><button type="button" onClick={() => go({ name: 'register', role: 'buyer' })} className="hover:text-[#133A20] cursor-pointer">{t('footer_reg_buyer')}</button></li>
                <li><button type="button" onClick={() => go({ name: 'login', role: 'admin' })} className="hover:text-[#133A20] cursor-pointer">{t('footer_admin_login')}</button></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#17211A]">{t('footer_support')}</h3>
              <p className="mt-3 text-sm text-[#526157] leading-relaxed">
                support@farmerconnect.local<br />
                +91 98450 11000<br />
                Mandya · Belagavi · Mysuru · Nashik · Guntur · Coimbatore
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    className={`rounded border px-2 py-0.5 text-xs transition-colors cursor-pointer ${
                      lang === l.code
                        ? 'border-[#1E5631] bg-[#E6F0E8] font-semibold text-[#133A20]'
                        : 'border-[#E0E7E1] text-[#526157] hover:border-[#1E5631]'
                    }`}
                  >
                    {l.nativeName}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-[#E0E7E1] pt-6 text-xs text-[#526157] sm:flex-row sm:items-center sm:justify-between">
            <span>{t('footer_copyright')}</span>
            <span>{t('footer_demo_note')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
