import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock3, MapPin, Minus, Plus, Truck } from 'lucide-react';
import { date } from '../../lib/format';
import { PageTitle, Empty, useShop } from '../../components/ui';
import { useTranslation } from 'react-i18next';

export const TrackingPage = () => {
  const { t } = useTranslation('orders');
  const { id } = useParams();
  const { orders } = useShop();
  const order = orders.find((item) => item.id === id);
  if (!order) return <div className="mx-auto w-[calc(100%-40px)] max-w-[1360px] py-12"><Empty title={t('tracking.unavailableTitle')} text={t('detail.notFoundDescription')} to="/orders" action={t('detail.backToOrders')} /></div>;

  const milestones = t('tracking.milestones', { returnObjects: true }) as string[][];
  const currentStatus = order.status === 'pending'
    ? t('tracking.received')
    : order.status === 'delivered'
      ? t('tracking.delivered')
      : t('tracking.inProgress');
  const estimatedDate = order.estimatedDelivery ? date(order.estimatedDelivery) : t('detail.toBeConfirmed');

  return (
    <div className="mx-auto w-[calc(100%-64px)] max-w-[1360px] pt-[49px] pb-[110px] max-[800px]:w-[calc(100%-40px)] max-[600px]:w-[calc(100%-32px)]">
      <Link className="mb-6 inline-flex min-h-11 items-center gap-2 text-[11px] text-[var(--color-ink-muted)]" to={`/orders/${id}`}><ArrowLeft size={17} />{t('tracking.backToOrder')}</Link>
      <PageTitle eyebrow={t('tracking.eyebrow')} title={t('tracking.title')} description={t('tracking.description', { id, date: estimatedDate })} />
      <div className="grid min-h-[540px] grid-cols-[minmax(0,1.7fr)_minmax(290px,0.8fr)] border border-[var(--color-border)] max-[1100px]:grid-cols-1">
        <div className="relative min-h-[540px] overflow-hidden bg-[var(--color-map-surface)] max-[600px]:min-h-[390px]" aria-label={t('tracking.mapLabel')}>
          <div className="absolute inset-0 bg-[repeating-linear-gradient(30deg,transparent,transparent_72px,var(--color-map-road)_73px,var(--color-map-road)_82px,transparent_84px,transparent_130px),repeating-linear-gradient(120deg,transparent,transparent_85px,var(--color-map-road-strong)_86px,var(--color-map-road-strong)_98px,transparent_100px,transparent_155px)]" />
          <div className="absolute top-[32%] left-[-10%] h-[22px] w-[130%] rotate-[-23deg] bg-[var(--color-surface)] shadow-[0_0_0_1px_var(--color-map-border)]" />
          <div className="absolute top-[70%] left-[-10%] h-[15px] w-[120%] rotate-[31deg] bg-[var(--color-surface)] shadow-[0_0_0_1px_var(--color-map-border)]" />
          <div className="absolute top-[-10%] left-[49%] h-[120%] w-[18px] rotate-[15deg] bg-[var(--color-surface)] shadow-[0_0_0_1px_var(--color-map-border)]" />
          <div className="absolute top-[4%] left-[5%] h-[120px] w-[170px] rotate-[18deg] rounded-[45%] bg-[var(--color-map-park)]" />
          <div className="absolute right-[4%] bottom-[2%] h-[130px] w-[180px] rounded-[45%] bg-[var(--color-map-park)]" />
          <span className="absolute top-[17%] right-[18%] z-[1] text-[10px] font-bold tracking-[0.12em] text-[var(--color-ink-green)]">ANTANANARIVO</span>
          <span className="absolute bottom-[27%] left-[11%] z-[1] text-[10px] font-bold tracking-[0.12em] text-[var(--color-ink-green)]">ANALAKELY</span>
          <span className="absolute top-[56%] right-[8%] z-[1] text-[10px] font-bold tracking-[0.12em] text-[var(--color-ink-green)]">ANKORONDRANO</span>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 520" preserveAspectRatio="none" aria-hidden="true"><path d="M145 330 C230 340 210 225 335 260 S445 180 540 155" fill="none" stroke="white" strokeWidth="15" strokeLinecap="round"/><path d="M145 330 C230 340 210 225 335 260 S445 180 540 155" fill="none" stroke="var(--color-smart-blue-500)" strokeWidth="6" strokeLinecap="round" /></svg>
          <span className="absolute top-[60%] left-[20%] z-[3] grid size-11 place-items-center rounded-full bg-[var(--color-smart-blue-950)] text-white"><Truck size={21} /></span>
          <span className="absolute top-[24%] right-[19%] z-[3] grid size-11 place-items-center rounded-full bg-[var(--color-black-700)] text-white"><MapPin size={23} fill="currentColor" /></span>
          <div className="absolute top-[15px] right-[15px] grid gap-3 bg-white p-2.5"><Plus size={20} /><Minus size={20} /></div>
          <p className="absolute right-[9px] bottom-[9px] left-[9px] m-0 w-fit bg-[color-mix(in_srgb,var(--color-surface)_79%,transparent)] px-2 py-1 text-[9px] text-[var(--color-ink-muted)]">{t('tracking.mapNotice')}</p>
        </div>
        <aside className="bg-white p-[26px]">
          <div className="mb-[18px] grid size-[45px] place-items-center bg-[var(--color-tropical-teal-100)] text-[var(--color-black-800)]"><Truck size={24} /></div>
          <span className="mb-3 block text-[10px] font-extrabold tracking-[0.19em] text-[var(--color-black-800)]">{t('tracking.currentStatus')}</span>
          <h2 className="mb-2.5 font-['Playfair_Display'] text-[29px] font-normal">{currentStatus}</h2>
          <p className="text-[11px] leading-[1.7] text-[var(--color-ink-subtle)]">{t('tracking.statusDescription')}</p>
          <div className="my-5 flex items-center gap-2.5 bg-[var(--color-parchment-50)] p-[15px] text-[11px]"><Clock3 size={19} /><span>{t('detail.estimatedDelivery')} <strong>{estimatedDate}</strong></span></div>
          <div className="border-t border-[var(--color-border-soft)] pt-5"><h3 className="mb-5 text-[12px]">{t('tracking.stepsTitle')}</h3>{milestones.map(([title, subtitle], index) => <div key={title} className={`relative flex gap-3 pb-[17px] text-[11px] ${index <= 1 ? 'text-[var(--color-smart-blue-950)]' : 'text-[var(--color-ink-faint)]'}`}><span className={`size-[13px] flex-none rounded-full border-2 border-current ${index <= 1 ? 'bg-[var(--color-black-700)]' : ''}`} /><div><strong>{title}</strong><p className="mt-1 text-[11px] leading-[1.7] text-[var(--color-ink-subtle)]">{subtitle}</p></div></div>)}</div>
          <div className="flex gap-2.5 border-t border-[var(--color-border-soft)] pt-5 text-[11px] text-[var(--color-ink-subtle)]"><MapPin size={18} /><span><strong className="mb-1 block text-[var(--color-smart-blue-950)]">{t('detail.destination')}</strong>{order.address?.street}, {order.address?.city}</span></div>
        </aside>
      </div>
    </div>
  );
};
