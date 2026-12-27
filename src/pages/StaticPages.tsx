import React, { useState } from 'react';
import type { PageRoute } from '../types';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

export const AboutPage: React.FC<{ navigate: (next: PageRoute) => void }> = ({ navigate }) => {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-[960px] px-6 py-14">
      <p className="text-xs font-medium text-[#7B5D0B]">{t('tagline')}</p>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#133A20]">{t('about_title')}</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#526157]">
        {t('about_lead')}
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#133A20]">{t('about_obj_title')}</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#526157] list-disc pl-5">
            <li>{t('about_obj_1')}</li>
            <li>{t('about_obj_2')}</li>
            <li>{t('about_obj_3')}</li>
            <li>{t('about_obj_4')}</li>
          </ul>
        </div>
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#133A20]">{t('about_reach_title')}</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#526157] list-disc pl-5">
            <li>{t('about_reach_1')}</li>
            <li>{t('about_reach_2')}</li>
            <li>{t('about_reach_3')}</li>
            <li>{t('about_reach_4')}</li>
          </ul>
          <button
            type="button"
            onClick={() => navigate({ name: 'explore', tab: 'farmers' })}
            className="mt-5 rounded-md bg-[#1E5631] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133A20] cursor-pointer"
          >
            {t('home_view_all_farmers')}
          </button>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { notify } = useStore();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
    notify('Your message has been recorded.');
  };

  return (
    <div className="mx-auto max-w-xl px-6 py-14">
      <div className="rounded-lg border border-[#E0E7E1] bg-white p-7">
        <h1 className="font-display text-3xl font-bold text-[#133A20]">{t('contact_title')}</h1>
        <p className="mt-2 text-sm text-[#526157]">{t('contact_sub')}</p>
        {submitted && (
          <div className="mt-4 rounded-md border border-[#B7DFC2] bg-[#E6F4EA] px-3 py-2 text-sm text-[#133A20]">
            {t('contact_thanks')}
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('auth_full_name')}</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('auth_email')}</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#17211A]">{t('col_message')}</label>
            <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none" />
          </div>
          <button type="submit" className="rounded-md bg-[#1E5631] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133A20] cursor-pointer">
            {t('contact_send')}
          </button>
        </form>
      </div>
    </div>
  );
};

export const ContactFarmerPage: React.FC<{ cropId: number; navigate: (next: PageRoute) => void }> = ({
  cropId,
  navigate,
}) => {
  const { state, currentUser, login, lastEmail, sendEnquiry } = useStore();
  const { t, tDistrict } = useLanguage();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loginEmail, setLoginEmail] = useState(lastEmail ?? '');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const crop = state.crops.find((c) => c.crop_id === cropId);
  const farmer = state.farmers.find((f) => f.farmer_id === crop?.farmer_id);
  const farmerUser = state.users.find((u) => u.user_id === farmer?.user_id);

  if (!crop) {
    return (
      <div className="mx-auto max-w-lg px-6 py-16 text-center">
        <p className="text-sm text-[#526157]">{t('details_not_found')}</p>
      </div>
    );
  }

  if (!currentUser || currentUser.role !== 'buyer') {
    const handleInlineLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError('');
      const res = await login(loginEmail, loginPassword);
      if (!res.ok) {
        setLoginError(res.error ?? 'Sign in failed.');
      }
    };

    return (
      <div className="mx-auto max-w-md px-6 py-14">
        <div className="rounded-lg border border-[#E0E7E1] bg-white p-7">
          <h1 className="font-display text-2xl font-bold text-[#133A20]">{t('cf_login_req')}</h1>
          <p className="mt-1.5 text-sm text-[#526157]">
            {t('cf_login_sub')} <strong>{crop.crop_name}</strong>.
          </p>
          <p className="mt-1 text-xs text-[#1E5631]">{t('auth_login_once_hint')}</p>

          {loginError && (
            <div className="mt-4 rounded-md border border-[#F2C6C2] bg-[#FDF2F1] px-3 py-2 text-xs text-[#9E2A22]">
              {loginError}
            </div>
          )}

          <form onSubmit={handleInlineLogin} className="mt-5 space-y-3.5">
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
              onClick={() => navigate({ name: 'register', role: 'buyer', returnTo: { name: 'contact_farmer', cropId } })}
              className="font-semibold text-[#1E5631] hover:underline cursor-pointer"
            >
              {t('auth_register_once_cta')}
            </button>
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = sendEnquiry(crop.crop_id, message);
    if (!res.ok) {
      setError(res.error ?? 'Could not send enquiry.');
      return;
    }
    navigate({ name: 'buyer_dashboard' });
  };

  return (
    <div className="mx-auto max-w-lg px-6 py-14">
      <div className="rounded-lg border border-[#E0E7E1] bg-white p-7">
        <h1 className="font-display text-2xl font-bold text-[#133A20]">{t('cf_title')}</h1>
        <p className="mt-1 text-sm text-[#526157]">
          {crop.crop_name} · {farmerUser?.name ?? 'Local Farmer'} ({tDistrict(crop.district)})
        </p>
        {error && <div className="mt-4 rounded-md bg-[#FDF2F1] px-3 py-2 text-xs text-[#9E2A22]">{error}</div>}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#17211A]">
              {t('cf_msg_label')}
            </label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={t('cf_msg_placeholder')}
              className="mt-1 w-full rounded-md border border-[#CBD5CD] px-3 py-2 text-sm focus:border-[#1E5631] focus:outline-none"
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="rounded-md bg-[#1E5631] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#133A20] cursor-pointer">
              {t('cf_submit')}
            </button>
            <button type="button" onClick={() => navigate({ name: 'crop_details', cropId })} className="rounded-md border border-[#E0E7E1] px-4 py-2.5 text-sm font-medium text-[#526157] cursor-pointer">
              {t('farmer_cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
