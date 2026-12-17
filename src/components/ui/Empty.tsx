import { ArrowRight, ShoppingBag } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Empty = ({
  icon: Icon = ShoppingBag,
  title,
  text,
  to,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  text: string;
  to?: string;
  action?: string;
}) => {
  const { t } = useTranslation();
  return (
  <div className="flex min-h-[320px] flex-col items-center justify-center bg-[var(--color-parchment-50)] px-5 py-[45px] text-center">
    <div className="mb-5 grid size-[72px] place-items-center rounded-full bg-[var(--color-tropical-teal-100)] text-[var(--color-black-800)]">
      <Icon size={30} />
    </div>
    <h2 className="mb-2 font-['Playfair_Display'] text-[28px] font-normal">
      {t(title)}
    </h2>
    <p className="mb-[21px] max-w-[340px] text-[12px] leading-[1.7] text-[var(--color-ink-muted)]">
      {t(text)}
    </p>
    {to && (
      <Link
        className="inline-flex items-center justify-center gap-[11px] rounded-[4px] bg-[var(--color-smart-blue-950)] px-[19px] py-[13px] text-[12px] font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-smart-blue-800)]"
        to={to}
      >
        {t(action || 'Explorer les produits')}
        <ArrowRight size={17} />
      </Link>
    )}
  </div>
  );
};
