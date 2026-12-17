import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CreditCard,
  ChevronDown,
  LockKeyhole,
  MapPin,
  Package,
  Settings2,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { User } from '../../lib/types';
import { useTranslation } from 'react-i18next';
import { Button, Field, useShop } from '../../components/ui';
import { accountApi, buyerApi } from '../../lib/api';
import type { SecuritySettings } from '../../lib/types';
import { AdvancedSettingsPage } from './AdvancedSettingsPage';

export const AccountHome = () => {
  const { t } = useTranslation('account');
  const { profile } = useOutletContext<{ profile: User }>();
  const { notify } = useShop();
  const [security, setSecurity] = useState<SecuritySettings | null>(null);
  const [hasPaymentMethod, setHasPaymentMethod] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [channel, setChannel] = useState<'email' | 'phone' | ''>('');
  const [codeSent, setCodeSent] = useState(false);
  const [sudoVerified, setSudoVerified] = useState(false);
  const [sudoBusy, setSudoBusy] = useState(false);
  useEffect(() => {
    void Promise.all([accountApi.security(), buyerApi.paymentMethods()])
      .then(([settings, methods]) => { setSecurity(settings); setHasPaymentMethod(methods.length > 0); })
      .catch(() => { setSecurity(null); setHasPaymentMethod(false); });
  }, []);
  const checks = [Boolean(profile.email), Boolean(profile.phone), Boolean(security?.twoFactorEnabled), hasPaymentMethod];
  const progress = Math.round(checks.filter(Boolean).length * 25);
  const sendSudoCode = async () => {
    if (!channel) return;
    setSudoBusy(true);
    try { await accountApi.sendSudoCode(channel); setCodeSent(true); notify(t('home.advanced.codeSent')); }
    catch (error) { notify(error instanceof Error ? error.message : t('home.advanced.sendError')); }
    finally { setSudoBusy(false); }
  };
  const verifySudoCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get('code') || '');
    if (!channel) return;
    setSudoBusy(true);
    try { await accountApi.verifySudoCode(channel, code); setSudoVerified(true); notify(t('home.advanced.unlocked')); }
    catch (error) { notify(error instanceof Error ? error.message : t('home.advanced.verifyError')); }
    finally { setSudoBusy(false); }
  };
  const shortcuts: { to: string; key: string; icon: LucideIcon }[] = [
    { to: '/account/profile', key: 'profile', icon: UserRound },
    { to: '/orders', key: 'orders', icon: Package },
    { to: '/account/addresses', key: 'addresses', icon: MapPin },
    { to: '/account/payments', key: 'payments', icon: CreditCard },
    { to: '/account/security', key: 'security', icon: LockKeyhole },
    { to: '/account/privacy', key: 'privacy', icon: ShieldCheck },
    { to: '/account/preferences', key: 'preferences', icon: Settings2 },
  ];

  return (
    <div>
      <div className="mb-6 rounded-2xl bg-[linear-gradient(135deg,var(--color-smart-blue-950),var(--color-smart-blue-700))] p-6 text-white shadow-[0_16px_34px_var(--color-shadow-soft)] max-[600px]:p-5">
        <span className="text-[10px] font-extrabold tracking-[0.16em] text-white/70 uppercase">{t('home.eyebrow')}</span>
        <h2 className="mt-2 font-['Playfair_Display'] text-3xl font-normal">{t('home.greeting', { name: profile.firstName })}</h2>
        <p className="mt-2 max-w-xl text-[13px] leading-6 text-white/80">{t('home.description')}</p>
      </div>

      <section className="mb-6 rounded-2xl border border-[var(--color-parchment-200)] bg-white p-6 shadow-[0_12px_32px_var(--color-shadow-soft)] max-[600px]:p-5" aria-labelledby="account-setup-title">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-[var(--color-smart-blue-700)]">{t('home.setup.eyebrow')}</p><h3 id="account-setup-title" className="m-0">{t('home.setup.title')}</h3><p className="mb-0 mt-1 text-sm text-[var(--color-ink-muted)]">{t('home.setup.description')}</p></div>
          <strong className="text-2xl text-[var(--color-smart-blue-950)]">{progress}%</strong>
        </div>
        <div className="my-4 h-2 overflow-hidden rounded-full bg-[var(--color-parchment-100)]" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={t('home.setup.progress')}><div className="h-full rounded-full bg-[var(--color-smart-blue-700)] transition-[width] duration-300" style={{width:`${progress}%`}} /></div>
        <ul className="grid grid-cols-2 gap-3 p-0 max-[600px]:grid-cols-1">
          {checks.map((done, i) => <li key={i} className="flex list-none items-center gap-2 text-sm"><span className={`grid size-6 place-items-center rounded-full ${done ? 'bg-[var(--color-tropical-teal-100)] text-[var(--color-smart-blue-950)]' : 'bg-[var(--color-parchment-100)] text-[var(--color-ink-subtle)]'}`}>{done ? <Check size={15}/> : <span className="size-2 rounded-full bg-current"/>}</span>{t(`home.setup.items.${['email','phone','twoFactor','payment'][i]}`)}</li>)}
        </ul>
        {!security?.twoFactorEnabled && <button type="button" onClick={() => setAdvancedOpen(true)} className="mt-2 flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[var(--color-smart-blue-800)] underline underline-offset-4 focus-visible:outline-2">{t('home.setup.enableTwoFactor')} <ArrowRight size={16}/></button>}
      </section>

      <section className="mb-6 overflow-hidden rounded-2xl border border-[var(--color-parchment-200)] bg-white shadow-[0_12px_32px_var(--color-shadow-soft)]">
        <button type="button" aria-expanded={advancedOpen} onClick={() => { setAdvancedOpen((open) => !open); if (advancedOpen) {setSudoVerified(false);setCodeSent(false);setChannel('');} }} className="flex min-h-14 w-full items-center justify-between gap-3 px-6 py-4 text-left focus-visible:outline-2 max-[600px]:px-5"><span><strong className="block text-sm">{t('home.advanced.toggleTitle')}</strong><span className="mt-1 block text-xs text-[var(--color-ink-muted)]">{t('home.advanced.toggleDescription')}</span></span><ChevronDown className={`transition-transform ${advancedOpen ? 'rotate-180' : ''}`} size={19}/></button>
        {advancedOpen && <div className="border-t border-[var(--color-parchment-200)] p-6 max-[600px]:p-5">
          {!sudoVerified ? <div className="max-w-xl"><p className="text-sm leading-6">{t('home.advanced.sudoIntro')}</p><label className="mb-4 block text-xs font-semibold">{t('home.advanced.channelLabel')}<select className="mt-2 block min-h-11 w-full rounded-xl border border-[var(--color-parchment-300)] bg-white px-3" value={channel} onChange={(event) => {setChannel(event.target.value as 'email'|'phone'|'');setCodeSent(false);}}><option value="">{t('home.advanced.selectChannel')}</option>{profile.email && <option value="email">{t('home.advanced.emailChannel', {address: profile.email})}</option>}{profile.phone && <option value="phone">{t('home.advanced.phoneChannel', {phone: profile.phone})}</option>}</select></label>
            {!codeSent ? <Button type="button" disabled={!channel || sudoBusy} onClick={sendSudoCode}>{sudoBusy ? t('home.advanced.sending') : t('home.advanced.sendCode')}</Button> : <form className="space-y-4" onSubmit={verifySudoCode}><p role="status" className="text-sm">{t('home.advanced.codeSentTo', {channel: channel === 'email' ? profile.email : profile.phone})}</p><Field label={t('home.advanced.codeLabel')} name="code" autoComplete="one-time-code" inputMode="numeric" required/><Button disabled={sudoBusy}>{sudoBusy ? t('home.advanced.verifying') : t('home.advanced.verify')}</Button></form>}
          </div> : <AdvancedSettingsPage />}
        </div>}
      </section>

      <div className="grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
        {shortcuts.map(({ to, key, icon: Icon }) => (
          <Link
            className="group flex min-h-[112px] items-center gap-4 rounded-2xl border border-[var(--color-parchment-200)] bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-smart-blue-500)] hover:shadow-[0_12px_28px_var(--color-shadow-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-smart-blue-700)]"
            key={to}
            to={to}
          >
            <span className="grid size-11 flex-none place-items-center rounded-xl bg-[var(--color-parchment-50)] text-[var(--color-smart-blue-950)] transition-colors group-hover:bg-[var(--color-tropical-teal-100)]">
              <Icon size={20} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-[13px] text-[var(--color-smart-blue-950)]">{t(`home.shortcuts.${key}.title`)}</strong>
              <span className="mt-1 block text-[11px] leading-5 text-[var(--color-ink-subtle)]">{t(`home.shortcuts.${key}.description`)}</span>
            </span>
            <ArrowRight className="flex-none text-[var(--color-ink-faint)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--color-smart-blue-950)]" size={17} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
};
