import { Star } from 'lucide-react';

export const Stars = ({
  rating,
  count,
}: {
  rating: number;
  count?: number;
}) => (
  <span className="inline-flex items-center gap-1 text-[11px] text-[var(--color-parchment-600)]">
    <Star size={14} fill="currentColor" strokeWidth={1.5} />
    <strong className="font-bold text-[var(--color-smart-blue-950)]">
      {rating.toFixed(1)}
    </strong>
    {count !== undefined && (
      <span className="text-[var(--color-ink-faint)]">({count})</span>
    )}
  </span>
);
