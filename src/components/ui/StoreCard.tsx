import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Store } from '../../lib/types';
import { Stars } from './Stars';

export const StoreCard = ({ store }: { store: Store }) => (
  <Link
    className="group block overflow-hidden rounded-[24px] border border-[rgba(19,31,52,0.08)] bg-white/80 shadow-[0_12px_28px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(15,23,42,0.12)]"
    to={`/stores/${store.id}`}
  >
    <div className="relative h-[160px] overflow-hidden">
      <img
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        src={store.coverUrl || undefined}
        alt=""
        loading="lazy"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgba(11,23,51,0.3))]" />
    </div>
    <div className="relative px-[22px] pb-[19px] pt-0">
      <img
        className="relative -mt-7 size-[60px] rounded-full border-4 border-white object-cover shadow-[0_12px_22px_rgba(15,23,42,0.14)]"
        src={store.logoUrl || undefined}
        alt=""
      />
      <div className="mt-2.5">
        <h3 className="flex items-center gap-1 text-[17px] font-semibold text-[var(--color-smart-blue-950)]">
          {store.name}{' '}
          {store.verified && (
            <ShieldCheck
              size={16}
              className="text-[var(--color-black-800)]"
              aria-label="Boutique vérifiée"
            />
          )}
        </h3>
        <span className="text-[11px] text-[var(--color-ink-faint)]">
          {store.location}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--color-ink-muted)]">
        <Stars rating={store.rating} count={store.reviewsCount} />
        <span>{store.productsCount} produits</span>
      </div>
      <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold text-[var(--color-smart-blue-950)]">
        Découvrir la boutique <ArrowRight size={16} />
      </span>
    </div>
  </Link>
);
