import { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import type { Review } from '../../lib/types';
import { Button } from './Button';
import { CursorList } from './CursorList';
import { Empty } from './Empty';
import { ReviewCard } from './ReviewCard';
import { SectionTitle } from './SectionTitle';

export const Reviews = ({
  title = "Ce qu'ils en pensent",
  reviews = [],
}: {
  title?: string;
  reviews?: Review[];
}) => {
  const [rating, setRating] = useState('all');
  const filtered = useMemo(
    () => reviews.filter((review) => rating === 'all' || review.rating === +rating),
    [rating, reviews],
  );
  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section className="my-20">
      <SectionTitle eyebrow="LES AVIS" title={title} />
      <div className="my-[30px] flex items-center gap-[30px] bg-[var(--color-parchment-50)] p-[27px] max-[600px]:p-[17px]">
        <div className="border-r border-[var(--color-parchment-200)] pr-[27px] font-['Playfair_Display'] text-[47px] font-medium max-[600px]:pr-[17px] max-[600px]:text-[37px]">
          {averageRating ?? '—'}<span className="font-['DM_Sans'] text-[17px] font-normal text-[var(--color-ink-faint)]">{averageRating ? ' / 5' : ''}</span>
          <small className="block font-['DM_Sans'] text-[16px] tracking-[4px] text-[var(--color-parchment-600)]">
            {averageRating ? '★'.repeat(Math.round(Number(averageRating))).padEnd(5, '☆') : '☆☆☆☆☆'}
          </small>
        </div>
        <div>
          <strong className="font-['Playfair_Display'] text-[19px] font-medium">
            {reviews.length ? `${reviews.length} avis client${reviews.length > 1 ? 's' : ''}` : 'Aucun avis pour le moment'}
          </strong>
          <p className="mt-1.5 text-[12px] text-[var(--color-ink-subtle)]">
            Des retours sincères de notre communauté.
          </p>
        </div>
      </div>
      <div className="my-[22px] flex flex-wrap gap-2 max-[600px]:gap-1">
        {['all', '5', '4', '3', '2', '1'].map((value) => (
          <Button
            key={value}
            variant={rating === value ? 'dark' : 'outline'}
            onClick={() => setRating(value)}
          >
            {value === 'all' ? 'Tous' : `${value} ★`}
          </Button>
        ))}
      </div>
      <div className="max-w-[840px]">
        <CursorList
          key={rating}
          items={filtered}
          render={(review) => <ReviewCard key={review.id} review={review} />}
          skeleton={
            <>
              <div className="my-[15px] h-[110px] animate-[shimmer_1.5s_infinite] bg-[linear-gradient(90deg,var(--color-parchment-50)_20%,var(--color-parchment-100)_50%,var(--color-parchment-50)_80%)] bg-[length:220%_100%]" />
              <div className="my-[15px] h-[110px] animate-[shimmer_1.5s_infinite] bg-[linear-gradient(90deg,var(--color-parchment-50)_20%,var(--color-parchment-100)_50%,var(--color-parchment-50)_80%)] bg-[length:220%_100%]" />
            </>
          }
          empty={
            <Empty
              icon={Star}
              title="Pas encore d'avis"
              text="Les premiers avis apparaîtront ici."
            />
          }
        />
      </div>
    </section>
  );
};
