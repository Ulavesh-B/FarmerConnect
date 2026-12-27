import React, { useState } from 'react';
import type { PageRoute, UserRole } from '../types';
import { DISTRICTS, DISTRICT_STATE_MAP } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

interface LoginPageProps {
  initialRole?: UserRole;
  prefillEmail?: string;
  returnTo?: PageRoute;
  navigate: (next: PageRoute) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  initialRole,
  prefillEmail,
  returnTo,
  navigate,
}) => {
  const { state, login, lastEmail } = useStore();
  const { t, tDistrict } = useLanguage();
  const [email, setEmail] = useState(prefillEmail ?? lastEmail ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // Only enforce role restriction if explicitly entering the admin portal route
    const expectedRole = initialRole === 'admin' ? 'admin' : undefined;
    const res = await login(email, password, expectedRole);
    if (!res.ok || !res.user) {
      setError(res.error ?? 'Sign in failed.');
      return;
    }
    if (returnTo) {
      navigate(returnTo);
      return;
    }
    if (res.user.role === 'farmer') navigate({ name: 'farmer_dashboard' });
    else if (res.user.role === 'buyer') navigate({ name: 'buyer_dashboard' });
    else navigate({ name: 'admin_dashboard' });
  };

  const quickFill = (targetRole: UserRole, customEmail?: string) => {
    setPassword('password');
    setError('');
    if (customEmail) {
      setEmail(customEmail);
    } else if (targetRole === 'admin') {
      setEmail('admin@farmerconnect.local');
    } else if (targetRole === 'farmer') {
      setEmail('ramesh@farmerconnect.local');
    } else {
      setEmail('anita@farmerconnect.local');
    }
  };

  const registeredFarmers = state.farmers.map((f) => {
    const user = state.users.find((u) => u.user_id === f.user_id);
    return { ...f, user };
  });

  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <div className="rounded-lg border border-[#E0E7E1] bg-white p-7">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">
          {initialRole === 'admin' ? t('auth_admin_login_title') : t('auth_login_title')}
        </h1>
        <p className="mt-1 text-sm text-[#526157]">
          {initialRole === 'admin' ? t('auth_choose_role') : t('auth_login_once_hint')}
        </p>

        {error && (
          <div className="mt-4 rounded-md border border-[#F2C6C2] bg-[#FDF2F1] px-3 py-2 text-xs text-[#9E2A22]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('auth_email')}</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

        <p className="mt-5 text-center text-xs text-[#526157]">
          {t('auth_new_user')}{' '}
          <button
            type="button"
            onClick={() => navigate({ name: 'register', role: 'buyer', returnTo })}
            className="font-semibold text-[#1E5631] hover:underline cursor-pointer"
          >
            {t('home_cta_reg_buyer')}
          </button>
          {' · '}
          <button
            type="button"
            onClick={() => navigate({ name: 'register', role: 'farmer', returnTo })}
            className="font-semibold text-[#1E5631] hover:underline cursor-pointer"
          >
            {t('home_cta_reg_farmer')}
          </button>
        </p>

        <div className="mt-6 rounded-md border border-[#E7D89E] bg-[#FAF4DC] p-3.5 text-xs text-[#526157]">
          <div className="font-semibold text-[#7B5D0B]">{t('auth_demo_creds')}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => quickFill('buyer')} className="rounded border border-[#D8C57E] bg-white px-2.5 py-1 font-medium text-[#133A20] hover:bg-[#F2F7F3] cursor-pointer">
              {t('auth_fill_buyer')}
            </button>
            <button type="button" onClick={() => quickFill('farmer')} className="rounded border border-[#D8C57E] bg-white px-2.5 py-1 font-medium text-[#133A20] hover:bg-[#F2F7F3] cursor-pointer">
              {t('auth_fill_farmer')}
            </button>
            <button type="button" onClick={() => quickFill('admin')} className="rounded border border-[#D8C57E] bg-white px-2.5 py-1 font-medium text-[#133A20] hover:bg-[#F2F7F3] cursor-pointer">
              {t('auth_fill_admin')}
            </button>
          </div>

          <div className="mt-3 border-t border-[#E7D89E] pt-2.5">
            <label className="block font-medium text-[#7B5D0B]">{t('auth_registered_sample')}</label>
            <select
              aria-label={t('auth_pick_farmer')}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) quickFill('farmer', e.target.value);
              }}
              className="mt-1.5 w-full rounded border border-[#D8C57E] bg-white px-2.5 py-1.5 text-xs text-[#17211A] focus:outline-none"
            >
              <option value="">{t('auth_pick_farmer')}</option>
              {registeredFarmers.map((f) => (
                <option key={f.farmer_id} value={f.user?.email ?? ''}>
                  {f.user?.name} — {tDistrict(f.district)} ({f.user?.email})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RegisterPageProps {
  initialRole: 'farmer' | 'buyer';
  returnTo?: PageRoute;
  navigate: (next: PageRoute) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  initialRole,
  returnTo,
  navigate,
}) => {
  const { register } = useStore();
  const { t, tDistrict, tRole } = useLanguage();
  const [role, setRole] = useState<'farmer' | 'buyer'>(initialRole);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    village: '',
    district: 'Mandya',
    state: 'Karnataka',
    location: '',
  });
  const [error, setError] = useState('');
  const [emailExists, setEmailExists] = useState(false);

  const handleDistrictChange = (selected: string) => {
    setForm((prev) => ({
      ...prev,
      district: selected,
      state: DISTRICT_STATE_MAP[selected] ?? prev.state,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEmailExists(false);
    const res = await register({ ...form, role });
    if (!res.ok) {
      setError(res.error ?? 'Registration failed.');
      setEmailExists(res.code === 'email_exists');
      return;
    }
    if (returnTo) {
      navigate(returnTo);
      return;
    }
    navigate(role === 'farmer' ? { name: 'farmer_dashboard' } : { name: 'buyer_dashboard' });
  };

  return (
    <div className="mx-auto max-w-lg px-6 py-12">
      <div className="rounded-lg border border-[#E0E7E1] bg-white p-7">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">
          {role === 'farmer' ? t('auth_farmer_reg_title') : t('auth_buyer_reg_title')}
        </h1>
        <p className="mt-1 text-sm text-[#526157]">{t('auth_register_once_note')}</p>

        <div className="mt-3 rounded-md border border-[#E0E7E1] bg-[#F2F7F3] px-3.5 py-2.5 text-xs text-[#133A20] flex flex-wrap items-center justify-between gap-2">
          <span>{t('auth_already_registered')}</span>
          <button
            type="button"
            onClick={() => navigate({ name: 'login', prefillEmail: form.email || undefined, returnTo })}
            className="font-semibold text-[#1E5631] underline cursor-pointer"
          >
            {t('auth_signin_email_pw')}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-md bg-[#F2F7F3] p-1">
          {(['buyer', 'farmer'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded py-1.5 text-xs font-semibold cursor-pointer ${
                role === r ? 'bg-white text-[#133A20] shadow-xs' : 'text-[#526157]'
              }`}
            >
              {tRole(r)} {t('auth_account_suffix')}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-md border border-[#F2C6C2] bg-[#FDF2F1] px-3 py-2.5 text-xs text-[#9E2A22]">
            <div>{error}</div>
            {emailExists && (
              <button
                type="button"
                onClick={() => navigate({ name: 'login', prefillEmail: form.email, returnTo })}
                className="mt-2 inline-flex rounded bg-[#1E5631] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#133A20] cursor-pointer"
              >
                {t('auth_signin_email_pw')}
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('auth_full_name')}</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('col_email')}</label>
              <input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('auth_phone_wa')}</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('auth_address')}</label>
            <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
          </div>

          {role === 'farmer' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#17211A]">{t('auth_village')}</label>
                <input required value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17211A]">{t('auth_district')}</label>
                <select
                  required
                  value={form.district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#CBD5CD] bg-white px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
                >
                  <option value="">{t('auth_select_district')}</option>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {tDistrict(d)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#17211A]">{t('auth_state')}</label>
                <input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[#17211A]">{t('auth_buyer_city')}</label>
              <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('auth_password_min')}</label>
            <input type="password" minLength={6} required autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
          </div>

          <button type="submit" className="w-full rounded-md bg-[#1E5631] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#133A20] cursor-pointer">
            {t('auth_create_account', { role: tRole(role) })}
          </button>
        </form>
      </div>
    </div>
  );
};
