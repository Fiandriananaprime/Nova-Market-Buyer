import { Heart } from 'lucide-react';
import type { Review } from '../../lib/types';
import { date } from '../../lib/format';

export const ReviewCard = ({ review }: { review: Review }) => (
  <article className="border-b border-[var(--color-parchment-100)] py-6">
    <div className="flex items-center gap-3">
      <div className="grid size-9 place-items-center rounded-full bg-[var(--color-tropical-teal-100)] font-bold text-[var(--color-black-800)]">
        {review.customerName[0]}
      </div>
      <div className="flex flex-col gap-1">
        <strong className="text-[12px]">{review.customerName}</strong>
        <span className="text-[10px] text-[var(--color-ink-faint)]">
          {date(review.date)} ·{' '}
          {review.verifiedPurchase ? 'Achat vérifié' : 'Avis client'}
        </span>
      </div>
      <div className="ml-auto tracking-[2px] text-[var(--color-parchment-600)]">
        {'★'.repeat(review.rating)}
        {'☆'.repeat(5 - review.rating)}
      </div>
    </div>
    <p className="my-[17px] text-[12px] leading-[1.8] text-[var(--color-ink-muted)]">
      {review.comment}
    </p>
    {review.reply && (
      <div className="mb-[18px] bg-[var(--color-parchment-50)] p-[15px] text-[11px]">
        <strong>Réponse de la boutique</strong>
        <p className="mt-1.5 text-[var(--color-ink-muted)]">{review.reply}</p>
      </div>
    )}
    <small className="flex items-center gap-1 text-[var(--color-ink-faint)]">
      <Heart size={13} /> Utile ({review.helpfulCount})
    </small>
  </article>
);
