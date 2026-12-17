import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, MapPin, Wallet } from 'lucide-react';
import { date, money } from '../../lib/format';
import { Button, PageTitle, Empty, useShop } from '../../components/ui';
import { checkoutApi } from '../../lib/api';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
export const OrderPage = () => {
  const { t } = useTranslation('orders');
  const { id } = useParams();
  const { orders, setOrders, notify } = useShop();
  const [cancelling, setCancelling] = useState(false);
  const order = orders.find((o) => o.id === id);
  if (!order)
    return (
      <div className="mx-auto w-[calc(100%-64px)] max-w-[1360px] pt-[49px] pb-[110px] max-[1100px]:w-[calc(100%-48px)] max-[800px]:w-[calc(100%-40px)] max-[800px]:max-w-[720px] max-[800px]:pt-[34px] max-[800px]:pb-[92px] max-[600px]:w-[calc(100%-32px)] max-[600px]:pt-[27px]">
        <Empty
          title={t('detail.notFoundTitle')}
          text={t('detail.notFoundDescription')}
          to="/orders"
          action={t('detail.backToOrders')}
        />
      </div>
    );
  const phases = [t('detail.phases.placed'), t('status.confirmed'), t('status.out_of_delivery'), t('status.delivered')];
  const current =
    order.status === 'pending'
      ? 0
      : order.status === 'confirmed'
        ? 1
        : order.status === 'out_of_delivery'
          ? 2
          : 3;
  return (
    <div className="mx-auto w-[calc(100%-64px)] max-w-[1360px] pt-[49px] pb-[110px] max-[1100px]:w-[calc(100%-48px)] max-[800px]:w-[calc(100%-40px)] max-[800px]:max-w-[720px] max-[800px]:pt-[34px] max-[800px]:pb-[92px] max-[600px]:w-[calc(100%-32px)] max-[600px]:pt-[27px]">
      <Link className="mb-6 inline-flex items-center gap-2 text-[11px] text-[var(--color-ink-muted)]" to="/orders">
        <ArrowLeft size={17} /> {t('detail.backToOrders')}
      </Link>
      <PageTitle
        eyebrow={t("detail.eyebrow")}
        title={t("detail.title", { id: order.id })}
        description={t("detail.placedOn", { date: date(order.createdAt) })}
        action={
          <span className="bg-[var(--color-tropical-teal-100)] px-2.5 py-2 text-[10px] font-bold whitespace-nowrap text-[var(--color-black-800)]">
            {t(`status.${order.status}`, { defaultValue: order.status })}
          </span>
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)_330px] gap-8 max-[1100px]:grid-cols-1">
        <div>
          <div className="mb-4 border border-[var(--color-border-soft)] p-7">
            <div className="flex items-center justify-between">
              <h2>{order.status === 'cancelled' ? t('detail.cancelledTitle') : t('detail.progressTitle')}</h2>
              {order.status !== 'cancelled' && (
                <Link className="text-[12px] font-bold underline underline-offset-4" to={`/orders/${order.id}/tracking`}>
                  {t('detail.trackDelivery')} <ArrowRight size={16} />
                </Link>
              )}
            </div>
            {order.status === 'cancelled' ? (
              <p className="my-7 rounded-lg bg-[var(--color-parchment-100)] p-4 text-sm">
                {t('detail.cancelledMessage')}
              </p>
            ) : <div className="my-7 flex justify-between gap-1">
              {phases.map((phase, i) => (
                <div className={`relative flex flex-1 flex-col gap-2.5 text-[10px] text-[var(--color-ink-faint)] ${i <= current ? 'text-[var(--color-smart-blue-950)]' : ''}`} key={phase}>
                  <span className={`relative z-10 grid size-6 place-items-center rounded-full border border-current bg-white ${i <= current ? 'bg-[var(--color-smart-blue-950)] text-white' : ''}`}>{i <= current ? <Check size={14} /> : i + 1}</span>
                  <strong className="font-normal">{phase}</strong>
                </div>
              ))}
            </div>}
            {order.status !== 'cancelled' && (
              <p className="text-[11px] leading-[1.7] text-[var(--color-ink-faint)]">{t('detail.estimatedDelivery')} {order.estimatedDelivery ? date(order.estimatedDelivery) : t('detail.toBeConfirmed')}</p>
            )}
          </div>
          <div className="mb-4 border border-[var(--color-border-soft)] p-7">
            <h2>{t("detail.itemsTitle")}</h2>
            {order.items.map((item, i) => (
              <div className="flex items-center gap-4 border-t border-[var(--color-border-soft)] py-4" key={i}>
                <img className="size-[65px] object-cover" src={item.image || undefined} alt="" />
                <div className="flex-1">
                  <Link to={`/products/${item.productId}`}>
                    <strong>{item.productName}</strong>
                  </Link>
                  <span className="mt-1.5 block text-[10px] text-[var(--color-ink-faint)]">{t('detail.sellerQuantity', { seller: item.sellerName, count: item.qty })}</span>
                </div>
                <strong>{money(item.price * item.qty)}</strong>
              </div>
            ))}
          </div>
        </div>
        <aside>
          <div className="mb-4 border border-[var(--color-border-soft)] p-7">
            <h2>{t('detail.summary')}</h2>
            <div className="my-3.5 flex justify-between text-[11px]">
              <span>{t('detail.subtotal')}</span>
              <strong>{money(order.subtotal)}</strong>
            </div>
            <div className="my-3.5 flex justify-between text-[11px]">
              <span>{t('detail.delivery')}</span>
              <strong>{money(order.deliveryFee)}</strong>
            </div>
            <div className="flex justify-between border-t border-[var(--color-border-soft)] pt-4 text-[15px]">
              <span>{t('detail.total')}</span>
              <strong>{money(order.total)}</strong>
            </div>
          </div>
          <div className="mb-4 border border-[var(--color-border-soft)] p-7">
            <h2>{t('detail.deliveryPayment')}</h2>
            <p className="flex gap-2.5 text-[11px] leading-[1.6] text-[var(--color-ink-muted)]">
              <MapPin size={17} />
              <span>
                {order.address?.recipientName}
                <br />
                {order.address?.street}, {order.address?.city}
              </span>
            </p>
            <p className="flex gap-2.5 text-[11px] leading-[1.6] text-[var(--color-ink-muted)]">
              <Wallet size={17} />
              <span>{t('payment.' + order.paymentMethod, { defaultValue: order.paymentMethod })} ? {t('status.' + order.paymentStatus, { defaultValue: order.paymentStatus })}</span>
            </p>
            {order.note && (
              <p className="flex gap-2.5 text-[11px] leading-[1.6] text-[var(--color-ink-muted)]">
                <span>{t('detail.deliveryNote', { note: order.note })}</span>
              </p>
            )}
          </div>
          {order.status !== 'cancelled' && <Link
            className="flex w-full items-center justify-center gap-2 bg-[var(--color-smart-blue-950)] px-4 py-3 text-[12px] font-bold text-white"
            to={`/orders/${order.id}/tracking`}
          >
            {t('detail.trackDelivery')} <ArrowRight size={17} />
          </Link>}
          {order.status === 'pending' && (
            <Button
              variant="ghost"
              className="w-full"
              disabled={cancelling}
              onClick={async () => {
                if (!window.confirm(t('detail.cancelConfirm'))) return;
                setCancelling(true);
                try {
                  const updated = await checkoutApi.cancelOrder(order.id);
                  setOrders((currentOrders) =>
                    currentOrders.map((currentOrder) =>
                      currentOrder.id === updated.id ? updated : currentOrder,
                    ),
                  );
                  notify(t('detail.cancelledToast'));
                } catch (error) {
                  notify(error instanceof Error ? error.message : t('detail.cancelError'));
                } finally {
                  setCancelling(false);
                }
              }}
            >
              {cancelling ? t('detail.cancelling') : t('detail.cancelOrder')}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
};
