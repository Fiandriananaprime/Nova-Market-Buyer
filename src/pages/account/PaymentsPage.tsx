import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { CreditCard, LoaderCircle, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PaymentProviderVisual, type WalletProvider } from '../../components/payment/PaymentProviderVisual';
import { Button, Field, useShop } from '../../components/ui';
import { buyerApi } from '../../lib/api';
import { peekResponseCache } from '../../lib/api/client';
import type { AddPaymentMethodRequest, PaymentMethod } from '../../lib/types';

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;
type MethodKind = AddPaymentMethodRequest['type'];

export const PaymentsPage = () => {
  const { t } = useTranslation('account');
  const { notify } = useShop();
  const [methods, setMethods] = useState<PaymentMethod[]>(() => peekResponseCache<PaymentMethod[]>('/buyer/payment-methods') || []);
  const [loading, setLoading] = useState(() => !peekResponseCache('/buyer/payment-methods'));
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<MethodKind>('card');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    buyerApi.paymentMethods().then((items) => { if (active) setMethods(items); })
      .catch((error: unknown) => { if (active) notify(error instanceof Error ? error.message : t('payments.loadError')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [notify, t]);

  const saveWallet = async (event: FormEvent) => {
    event.preventDefault();
    if (kind === 'card') {
      notify(t('payments.saveError'));
      return;
    }
    if (!phone.trim()) return;
    setSaving(true);
    try {
      const walletProvider = kind === 'mvola' ? 'yas' : 'orange';
      const request: AddPaymentMethodRequest = { type: kind, provider: walletProvider, phone: phone.trim(), label: kind === 'mvola' ? 'Yas / MVola' : 'Orange Money', isDefault: methods.length === 0 };
      const created = await buyerApi.addPaymentMethod(request);
      setMethods((current) => [...current, created]); setAdding(false); setPhone(''); notify(t('payments.saved'));
    } catch (error) { notify(error instanceof Error ? error.message : t('payments.saveError')); }
    finally { setSaving(false); }
  };

  const remove = async (method: PaymentMethod) => {
    try { await buyerApi.deletePaymentMethod(method.id); setMethods((current) => current.filter((item) => item.id !== method.id)); notify(t('payments.removed')); }
    catch (error) { notify(error instanceof Error ? error.message : t('payments.removeError')); }
  };

  const setDefault = async (method: PaymentMethod) => {
    try { await buyerApi.setDefaultPaymentMethod(method.id); setMethods((current) => current.map((item) => ({ ...item, isDefault: item.id === method.id }))); }
    catch (error) { notify(error instanceof Error ? error.message : t('payments.defaultError')); }
  };

  return (
    <section className="border border-[var(--color-parchment-200)] bg-white p-7 max-[800px]:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-parchment-200)] pb-5">
        <div><p className="mb-1 text-[10px] font-bold tracking-[.16em] text-[var(--color-ink-muted)]">{t('payments.eyebrow')}</p><h2 className="m-0 text-xl">{t('payments.title')}</h2><p className="mt-2 text-sm text-[var(--color-ink-muted)]">{t('payments.description')}</p></div>
        <Button onClick={() => setAdding(true)}><Plus size={17} aria-hidden="true" />{t('payments.add')}</Button>
      </div>
      {loading && <p className="py-6 text-sm text-[var(--color-ink-muted)]" role="status">{t('payments.loading')}</p>}
      {!loading && methods.length === 0 && <div className="grid justify-items-center gap-2 py-12 text-center"><CreditCard className="text-[var(--color-ink-muted)]" size={28} aria-hidden="true"/><strong>{t('payments.emptyTitle')}</strong><p className="m-0 max-w-sm text-sm text-[var(--color-ink-muted)]">{t('payments.emptyDescription')}</p></div>}
      <div className="grid gap-4 pt-5 sm:grid-cols-2">
        {methods.map((method) => {
          const provider = method.provider?.toLowerCase();
          const walletProvider: WalletProvider | null = provider?.includes('orange') ? 'orange' : provider?.includes('yas') ? 'yas' : method.type === 'orange_money' ? 'orange_money' : method.type === 'mvola' ? 'mvola' : null;
          const wallet = walletProvider !== null;
          return <article key={method.id} className="min-w-0 rounded-2xl border border-[var(--color-parchment-200)] p-4">
            {wallet && walletProvider ? <PaymentProviderVisual provider={walletProvider} phone={method.phone} /> : <div className="flex min-h-[112px] items-center gap-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 px-5 text-white"><CreditCard size={28} aria-hidden="true"/><div><strong className="block">{method.brand || t('payments.card')}</strong><span className="text-sm text-white/75">•••• {method.last4 || method.label?.slice(-4) || '••••'}</span>{method.expMonth && method.expYear && <span className="mt-1 block text-xs text-white/70">{t('payments.expires')} {String(method.expMonth).padStart(2, '0')}/{method.expYear}</span>}</div></div>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              {method.isDefault ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800"><ShieldCheck size={14} aria-hidden="true"/>{t('payments.default')}</span> : <button type="button" onClick={() => void setDefault(method)} className="min-h-11 px-2 text-xs font-semibold text-[var(--color-smart-blue-800)] underline">{t('payments.makeDefault')}</button>}
              <button type="button" onClick={() => void remove(method)} className="inline-flex min-h-11 items-center gap-1 px-2 text-xs text-red-700 hover:underline" aria-label={`${t('payments.remove')} ${wallet ? (walletProvider?.includes('orange') ? 'Orange Money' : 'Yas / MVola') : t('payments.card')}`}><Trash2 size={15} aria-hidden="true"/>{t('payments.remove')}</button>
            </div>
          </article>;
        })}
      </div>
      {adding && <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--color-overlay)] p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setAdding(false); }}>
        <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8" role="dialog" aria-modal="true" aria-labelledby="payment-dialog-title">
          <button type="button" onClick={() => setAdding(false)} aria-label={t('payments.close')} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full hover:bg-slate-100"><X size={19}/></button>
          <h3 id="payment-dialog-title" className="mb-1 pr-10 text-xl font-bold">{t('payments.newTitle')}</h3><p className="mb-5 text-sm text-[var(--color-ink-muted)]">{t('payments.newDescription')}</p>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label={t('payments.providerLabel')}>
            {(['card', 'mvola', 'orange_money'] as MethodKind[]).map((option) => <button key={option} type="button" aria-pressed={kind === option} onClick={() => setKind(option)} className={`min-h-12 rounded-xl border px-2 text-xs font-semibold transition-colors ${kind === option ? 'border-[var(--color-smart-blue-700)] bg-blue-50 text-[var(--color-smart-blue-950)]' : 'border-[var(--color-parchment-200)] hover:bg-slate-50'}`}>{option === 'card' ? t('payments.card') : option === 'mvola' ? 'Yas / MVola' : 'Orange Money'}</button>)}
          </div>
          {kind === 'card' ? (stripePromise ? <Elements stripe={stripePromise}><StripeCardForm saving={saving} setSaving={setSaving} isDefault={methods.length === 0} onSaved={(method) => { setMethods((current) => [...current, method]); setAdding(false); notify(t('payments.saved')); }} onError={(message) => notify(message)} /></Elements> : <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{t('payments.stripeMissing')}</div>) : <form onSubmit={saveWallet} className="mt-5 grid gap-4"><PaymentProviderVisual provider={kind} compact/><Field label={t('payments.phone')} placeholder={t('payments.phonePlaceholder')} type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required/><Button type="submit" disabled={saving || !phone.trim()}>{saving ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true"/> : <Plus size={16} aria-hidden="true"/>}{saving ? t('payments.saving') : t('payments.addMethod')}</Button></form>}
        </div>
      </div>}
    </section>
  );
};

function StripeCardForm({ saving, setSaving, isDefault, onSaved, onError }: { saving: boolean; setSaving: (value: boolean) => void; isDefault: boolean; onSaved: (method: PaymentMethod) => void; onError: (message: string) => void }) {
  const { t } = useTranslation('account');
  const stripe = useStripe(); const elements = useElements();
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    const card = elements.getElement(CardElement);
    if (!card) return;
    setSaving(true);
    try {
      const result = await stripe.createPaymentMethod({ type: 'card', card });
      if (result.error || !result.paymentMethod) throw new Error(result.error?.message || t('payments.cardError'));
      const pm = result.paymentMethod;
      const request: AddPaymentMethodRequest = { type: 'card', provider: 'stripe', providerPaymentMethodId: pm.id, label: `${pm.card?.brand || t('payments.card')} •••• ${pm.card?.last4 || ''}`, isDefault };
      onSaved(await buyerApi.addPaymentMethod(request));
    } catch (error) { onError(error instanceof Error ? error.message : t('payments.saveError')); }
    finally { setSaving(false); }
  };
  return <form onSubmit={submit} className="mt-5 grid gap-4">
    <label className="grid gap-2 text-xs font-semibold text-[var(--color-smart-blue-950)]">
      <span>{t('payments.cardDetails')}</span>
      <span className="rounded-xl border border-[var(--color-parchment-200)] bg-white p-4">
        <CardElement options={{
          hidePostalCode: true,
          style: {
            base: { color: '#14213d', fontFamily: 'inherit', fontSize: '15px' },
            invalid: { color: '#b42318' },
          },
        }} />
      </span>
    </label>
    <p className="m-0 flex items-center gap-2 text-xs text-[var(--color-ink-muted)]"><ShieldCheck size={15} aria-hidden="true"/>{t('payments.secureNote')}</p>
    <Button type="submit" disabled={!stripe || saving}>{saving ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true"/> : <Plus size={16} aria-hidden="true"/>}{saving ? t('payments.saving') : t('payments.addMethod')}</Button>
  </form>;
}
