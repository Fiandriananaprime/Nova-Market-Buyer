import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { Button, Field, useShop } from '../../components/ui';
import { accountApi } from '../../lib/api';
import type { SecuritySettings } from '../../lib/types';
import { useTranslation } from 'react-i18next';

export const AdvancedSettingsPage = () => {
  const { t } = useTranslation();
  const { notify } = useShop();
  const [security, setSecurity] = useState<SecuritySettings | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string; qrCodeUrl?: string } | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [working, setWorking] = useState(false);
  useEffect(() => { accountApi.security().then(setSecurity).catch((error: unknown) => notify(error instanceof Error ? error.message : t('account:advanced.loadError'))); }, [notify, t]);

  const run = async (action: () => Promise<void>, done: () => void) => {
    setWorking(true);
    try { await action(); done(); }
    catch (error) { notify(error instanceof Error ? error.message : t('account:advanced.actionError')); }
    finally { setWorking(false); }
  };
  const changeEmail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const email = String(new FormData(event.currentTarget).get('email'));
    void run(() => accountApi.requestEmailChange(email), () => setEmailSent(true));
  };
  const confirmEmail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const code = String(new FormData(event.currentTarget).get('code'));
    void run(() => accountApi.confirmEmailChange(code), () => {notify(t('account:advanced.emailChanged')); window.location.reload();});
  };
  const changePassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    void run(async () => {
      await accountApi.changePassword({
        currentPassword: String(values.get('currentPassword')),
        newPassword: String(values.get('newPassword')),
      });
      form.reset();
    }, () => notify(t('account:advanced.passwordChanged')));
  };
  const start2fa = () => { setWorking(true); accountApi.setupTwoFactor().then(setSetup).catch((e: unknown) => notify(e instanceof Error ? e.message : t('account:advanced.actionError'))).finally(() => setWorking(false)); };
  const enable2fa = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const code = String(new FormData(event.currentTarget).get('code'));
    void run(async () => { const result = await accountApi.verifyTwoFactor(code); setRecoveryCodes(result.codes || []); setSecurity((s) => s ? {...s, twoFactorEnabled: true} : s); setSetup(null); }, () => notify(t('account:advanced.twoFactorEnabled')));
  };
  const disable2fa = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const code = String(new FormData(event.currentTarget).get('code'));
    void run(() => accountApi.disableTwoFactor(code), () => {setSecurity((s) => s ? {...s, twoFactorEnabled: false} : s); notify(t('account:advanced.twoFactorDisabled'));});
  };
  const regenerate = () => { setWorking(true); accountApi.regenerateRecoveryCodes().then((result) => setRecoveryCodes(result.codes || [])).catch((e: unknown) => notify(e instanceof Error ? e.message : t('account:advanced.actionError'))).finally(() => setWorking(false)); };

  return <div className="space-y-5">
    <header className="rounded-2xl border border-[var(--color-parchment-200)] bg-white p-7 shadow-[0_12px_32px_var(--color-shadow-soft)] max-[600px]:p-5"><p className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-[var(--color-smart-blue-700)]">{t('account:advanced.eyebrow')}</p><h2 className="m-0">{t('account:advanced.title')}</h2><p className="mb-0 mt-2 text-sm text-[var(--color-ink-muted)]">{t('account:advanced.description')}</p></header>

    <section className="rounded-2xl border border-[var(--color-parchment-200)] bg-white p-7 max-[600px]:p-5" aria-labelledby="email-change-title">
      <div className="mb-5 flex items-start gap-3"><Mail className="mt-1 text-[var(--color-smart-blue-700)]"/><div><h3 id="email-change-title" className="m-0">{t('account:advanced.emailTitle')}</h3><p className="mb-0 mt-1 text-sm text-[var(--color-ink-muted)]">{t('account:advanced.emailDescription')}</p></div></div>
      {!emailSent ? <form className="space-y-4" onSubmit={changeEmail}><Field label={t('account:advanced.newEmail')} name="email" type="email" autoComplete="email" required/><Button disabled={working}>{t('account:advanced.requestEmailChange')}</Button></form> : <form className="space-y-4" onSubmit={confirmEmail}><p className="text-sm">{t('account:advanced.confirmEmailDescription')}</p><Field label={t('account:advanced.emailCode')} name="code" autoComplete="one-time-code" required/><Button disabled={working}>{t('account:advanced.confirmEmail')}</Button></form>}
    </section>

    <section className="rounded-2xl border border-[var(--color-parchment-200)] bg-white p-7 max-[600px]:p-5" aria-labelledby="two-factor-title">
      <div className="mb-5 flex items-start gap-3"><ShieldCheck className="mt-1 text-[var(--color-smart-blue-700)]"/><div><h3 id="two-factor-title" className="m-0">{t('account:advanced.twoFactorTitle')}</h3><p className="mb-0 mt-1 text-sm text-[var(--color-ink-muted)]">{t('account:advanced.twoFactorDescription')}</p></div></div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--color-parchment-50)] p-4"><span className="flex items-center gap-2 text-sm font-semibold"><KeyRound size={17}/>{t('account:advanced.status')}</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${security?.twoFactorEnabled ? 'bg-[var(--color-tropical-teal-100)] text-[var(--color-smart-blue-950)]' : 'bg-[var(--color-parchment-200)] text-[var(--color-ink-muted)]'}`}>{security?.twoFactorEnabled ? t('account:advanced.enabled') : t('account:advanced.disabled')}</span></div>
      {security?.twoFactorEnabled ? <form className="space-y-4" onSubmit={disable2fa}><Field label={t('account:advanced.currentCode')} name="code" autoComplete="one-time-code" required/><div className="flex flex-wrap gap-3"><Button disabled={working}>{t('account:advanced.disable')}</Button><Button type="button" variant="outline" onClick={regenerate} disabled={working}>{t('account:advanced.regenerateCodes')}</Button></div></form> : setup ? <form className="space-y-4" onSubmit={enable2fa}>{setup.qrCodeUrl && <img src={setup.qrCodeUrl} alt={t('account:advanced.qrAlt')} className="size-44 rounded-lg border p-2"/>}<p className="text-sm">{t('account:advanced.scanQr')}</p><code className="block break-all rounded-lg bg-[var(--color-parchment-50)] p-3 text-sm">{setup.secret}</code><Field label={t('account:advanced.authenticatorCode')} name="code" autoComplete="one-time-code" inputMode="numeric" required/><Button disabled={working}>{t('account:advanced.enable')}</Button></form> : <Button type="button" onClick={start2fa} disabled={working}>{t('account:advanced.setup')}</Button>}
      {recoveryCodes.length > 0 && <div className="mt-5 rounded-xl border border-[var(--color-parchment-200)] p-4"><h4 className="mt-0">{t('account:advanced.recoveryCodes')}</h4><p className="text-sm">{t('account:advanced.recoveryHint')}</p><ul className="grid grid-cols-2 gap-2 font-mono text-sm">{recoveryCodes.map((code) => <li key={code}>{code}</li>)}</ul></div>}
    </section>

    <section className="rounded-2xl border border-[var(--color-parchment-200)] bg-white p-7 max-[600px]:p-5" aria-labelledby="password-title">
      <h3 id="password-title" className="mt-0">{t('account:advanced.passwordTitle')}</h3>
      <form className="space-y-4" onSubmit={changePassword}>
        <Field label={t('account:advanced.currentPassword')} name="currentPassword" type="password" autoComplete="current-password" required />
        <Field label={t('account:advanced.newPasswordLabel')} name="newPassword" type="password" autoComplete="new-password" minLength={8} required />
        <Button disabled={working}>{t('account:advanced.changePassword')}</Button>
      </form>
    </section>
  </div>;
};
