import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  LockKeyhole,
  MapPin,
  Plus,
  ShoppingBag,
  Sparkles,
  Store as StoreIcon,
  Truck,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { checkoutApi } from '../../lib/api/checkout';
import { money } from '../../lib/format';
import {
  Button,
  Field,
  PageTitle,
  Empty,
  useShop,
} from '../../components/ui';
import { useTranslation } from 'react-i18next';
export const CheckoutPage = () => {
  const { t } = useTranslation('checkout');
  const { cartItems: items, addresses } = useShop();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [addressId, setAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || '',
  );
  const [delivery, setDelivery] = useState('standard');
  const [payment, setPayment] = useState('mvola');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const fee =
    delivery === 'express' ? 20000 : delivery === 'pickup' ? 0 : 12000;
  const address = addresses.find((a) => a.id === addressId);
  const steps = [
    t('steps.address'),
    t('steps.delivery'),
    t('steps.payment'),
    t('steps.confirmation'),
  ];
  const next = () => {
    if (step === 0 && !address && delivery !== 'pickup') {
      setError(t('extra.chooseAddressError'));
      return;
    }
    if (
      step === 2 &&
      payment !== 'card' &&
      payment !== 'cod' &&
      !phone.trim()
    ) {
      setError(t('extra.paymentPhoneError'));
      return;
    }
    setError('');
    setStep(step + 1);
  };
  const submit = async () => {
    if (submissionInProgress.current) return;
    if (!address && delivery !== 'pickup') {
      setError(t('extra.addressRequiredError'));
      return;
    }
    submissionInProgress.current = true;
    setIsSubmitting(true);
    setError('');
    try {
      const orders = await checkoutApi.createOrder({
        addressId: address?.id,
        deliveryMethod: delivery,
        paymentMethod: payment,
        paymentPhoneNumber: phone.trim() || undefined,
        note: note.trim() || undefined,
      });
      if (!orders[0]?.id) {
        setError(t('extra.checkoutError'));
        return;
      }
      navigate(`/orders/${orders[0].id}`);
    } catch {
      setError(t('extra.checkoutError'));
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };
  if (!items.length)
    return (
      <div className="mx-auto w-[calc(100%-64px)] max-w-[1360px] pt-[49px] pb-[110px] max-[1100px]:w-[calc(100%-48px)] max-[800px]:w-[calc(100%-40px)] max-[800px]:max-w-[720px] max-[800px]:pt-[34px] max-[800px]:pb-[92px] max-[600px]:w-[calc(100%-32px)] max-[600px]:pt-[27px]">
        <Empty
          icon={ShoppingBag}
          title={t('Votre panier est vide')}
          text={t('extra.emptyCart')}
          to="/explore"
        />
      </div>
    );
  return (
    <div className="mx-auto w-[calc(100%-64px)] max-w-[1360px] pt-[49px] pb-[110px] max-[1100px]:w-[calc(100%-48px)] max-[800px]:w-[calc(100%-40px)] max-[800px]:max-w-[720px] max-[800px]:pt-[34px] max-[800px]:pb-[92px] max-[600px]:w-[calc(100%-32px)] max-[600px]:pt-[27px]">
      <PageTitle
        eyebrow={t('extra.eyebrow')}
        title={t('Finaliser ma commande')}
        description={t('extra.description')}
      />
      <div className="mb-8 grid grid-cols-4 border-y border-[var(--color-parchment-200)] max-[800px]:grid-cols-2">
        {steps.map((s, i) => (
          <div
            key={s}
            className={`border-b-2 px-3 py-4 text-center text-[11px] ${i === step ? 'border-[var(--color-smart-blue-950)] font-bold text-[var(--color-smart-blue-950)]' : i < step ? 'border-[var(--color-tropical-teal-500)] text-[var(--color-tropical-teal-700)]' : 'border-transparent text-[var(--color-ink-faint)]'}`}
          >
            <span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-[var(--color-parchment-100)]">{i < step ? <Check size={15} /> : i + 1}</span>
            {s}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-8 max-[800px]:block">
        <div className="border border-[var(--color-parchment-200)] bg-white p-7 max-[800px]:p-5">
          {step === 0 && (
            <>
              <h2>{t('Où souhaitez-vous être livré ?')}</h2>
              <p>{t('Choisissez une adresse enregistrée.')}</p>
              {addresses.map((a) => (
                <button
                  className={`flex w-full items-center gap-4 border border-[var(--color-parchment-200)] bg-white p-4 text-left ${
                    addressId === a.id ? 'active' : ''
                  }`}
                  onClick={() => setAddressId(a.id)}
                  key={a.id}
                >
                  <MapPin size={22} />
                  <span>
                    <strong>
                      {a.label} {a.isDefault && <small>{t('extra.defaultAddress')}</small>}
                    </strong>
                    <span>
                      {a.recipientName} · {a.phone}
                    </span>
                    <span>
                      {a.street}, {a.city}
                    </span>
                  </span>
                  <span className="ml-auto size-4 rounded-full border border-[var(--color-parchment-300)]" />
                </button>
              ))}
              <Link className="text-[12px] font-bold underline underline-offset-4" to="/account/addresses">
                <Plus size={17} /> {t('Ajouter une adresse')}
              </Link>
            </>
          )}
          {step === 1 && (
            <>
              <h2>{t('Choisissez votre livraison')}</h2>
              <p>{t('La meilleure option selon votre envie.')}</p>
              {[
                [
                  'standard',
                  t('delivery.standard.title'),
                  t('delivery.standard.description'),
                  12000,
                  Truck,
                ],
                [
                  'express',
                  t('delivery.express.title'),
                  t('delivery.express.description'),
                  20000,
                  Sparkles,
                ],
                [
                  'pickup',
                  t('delivery.pickup.title'),
                  t('delivery.pickup.description'),
                  0,
                  StoreIcon,
                ],
              ].map(([id, title, sub, price, Icon]) => {
                const I = Icon as LucideIcon;
                return (
                  <button
                    key={id as string}
                    className={`flex w-full items-center gap-4 border border-[var(--color-parchment-200)] bg-white p-4 text-left ${delivery === id ? 'border-[var(--color-smart-blue-950)] bg-[var(--color-parchment-50)]' : ''}`}
                    onClick={() => setDelivery(id as string)}
                  >
                    <I size={23} />
                    <span>
                      <strong>{title as string}</strong>
                      <span>{sub as string}</span>
                    </span>
                    <b>{price ? money(price as number) : t('delivery.free')}</b>
                    <span className="ml-auto size-4 rounded-full border border-[var(--color-parchment-300)]" />
                  </button>
                );
              })}
            </>
          )}
          {step === 2 && (
            <>
              <h2>{t('Comment souhaitez-vous payer ?')}</h2>
              <p>{t('Choisissez votre moyen de paiement préféré.')}</p>
              {[["mvola","MVola",t('extra.mobilePayment')],["orange_money","Orange Money",t('extra.mobilePayment')],["card",t('extra.bankCard'),t('extra.securePayment')],["cod",t('extra.payOnDelivery'),t('extra.payOnReceipt')]].map(([id, title, sub]) => (
                <button
                  key={id}
                  className={`flex w-full items-center gap-4 border border-[var(--color-parchment-200)] bg-white p-4 text-left ${payment === id ? 'border-[var(--color-smart-blue-950)] bg-[var(--color-parchment-50)]' : ''}`}
                  onClick={() => setPayment(id)}
                >
                  {id === 'card' ? (
                    <CreditCard size={22} />
                  ) : (
                    <Wallet size={22} />
                  )}
                  <span>
                    <strong>{title}</strong>
                    <span>{sub}</span>
                  </span>
                  <span className="ml-auto size-4 rounded-full border border-[var(--color-parchment-300)]" />
                </button>
              ))}
              {(payment === 'mvola' || payment === 'orange_money') && (
                <Field
                  label={t('extra.paymentPhoneLabel')}
                  type="tel"
                  placeholder={t('Téléphone pour le paiement')}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              )}
            </>
          )}
          {step === 3 && (
            <>
              <h2>{t('Tout est prêt ?')}</h2>
              <p>{t('Vérifiez les détails de votre commande avant de confirmer.')}</p>
              <div className="border-y border-[var(--color-parchment-200)] py-4">
                <h3>{t('Votre sélection')}</h3>
                {items.map((item) => (
                  <div className="flex items-center gap-3 border-b border-[var(--color-parchment-100)] py-3 last:border-0" key={item.id ?? item.productId}>
                    <img className="size-12 object-cover" src={item.image || undefined} alt="" />
                    <span className="flex-1 text-[12px]">
                      {item.productName}
                      <small className="mt-1 block text-[10px] text-[var(--color-ink-subtle)]">
                        {t('extra.sellerQuantity', { seller: item.sellerName, count: item.qty })}</small>
                    </span>
                    <strong className="text-[12px]">{money(item.price * item.qty)}</strong>
                  </div>
                ))}
              </div>
              <div className="my-5 grid grid-cols-2 gap-3 text-[12px] [&_span]:text-right [&_span]:text-[var(--color-ink-muted)]">
                <strong>{t('Livraison')}</strong>
                <span>
                  {delivery === 'standard'
                    ? t('delivery.standard.summary')
                    : delivery === 'express'
                      ? t('delivery.express.summary')
                      : t('delivery.pickup.summary')}{' '}
                  · {address?.street || t('delivery.pickupAddress')}
                </span>
                <strong>{t('Paiement')}</strong>
                <span>
                  {t('extra.paymentLabels.' + payment)}
                </span>
              </div>
              <label className="flex flex-col gap-2 text-[11px] font-bold text-[var(--color-ink-muted)]">
                <span>{t('Une note pour votre commande ? (facultatif)')}</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t('Instructions pour la livraison...')}
                />
              </label>
            </>
          )}
          {error && (
            <div className="mt-5 border-l-[3px] border-[var(--color-parchment-700)] bg-[var(--color-parchment-50)] p-[13px] text-[12px]" role="alert">
              {error}
            </div>
          )}
          <div className="mt-7 flex justify-between gap-3">
            {step > 0 && (
              <Button
                variant="outline"
                onClick={() => {
                  setError('');
                  setStep(step - 1);
                }}
              >
                <ArrowLeft size={17} /> {t('actions.back')}
              </Button>
            )}
            <Button
              onClick={step === 3 ? submit : next}
              disabled={step === 3 && isSubmitting}
              aria-busy={step === 3 && isSubmitting}
            >
              {step === 3 ? t('actions.confirm') : t('actions.continue')}
              <ArrowRight size={17} />
            </Button>
          </div>
        </div>
        <aside className="sticky top-5 border border-[var(--color-parchment-200)] bg-white p-6 max-[800px]:static max-[800px]:mt-6">
            <h2>{t('Votre commande')}</h2>
          {items.map((item) => (
            <div key={item.id ?? item.productId}>
              <span>
                {item.productName} × {item.qty}
              </span>
              <strong>{money(item.price * item.qty)}</strong>
            </div>
          ))}
          <div>
            <span>{t('Sous-total')}</span>
            <strong>{money(subtotal)}</strong>
          </div>
          <div>
            <span>{t('Livraison')}</span>
            <strong>{money(fee)}</strong>
          </div>
          <div className="flex justify-between border-t border-[var(--color-parchment-200)] pt-4">
            <span>{t('Total')}</span>
            <strong>{money(subtotal + fee)}</strong>
          </div>
          <p>
            <LockKeyhole size={16} /> {t('extra.secureInfo')}</p>
        </aside>
      </div>
    </div>
  );
};
