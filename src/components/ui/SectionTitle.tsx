import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const SectionTitle = ({
  eyebrow,
  title,
  to,
  link = 'Tout voir',
}: {
  eyebrow?: string;
  title: string;
  to?: string;
  link?: string;
}) => {
  const { t } = useTranslation();
  return (
  <div className="mb-8 flex items-end justify-between gap-[25px]">
    <div>
      {eyebrow && (
        <div className="mb-2 font-['Manrope'] text-[10px] font-extrabold tracking-[0.19em] text-[var(--color-black-800)] uppercase">
          {t(eyebrow)}
        </div>
      )}
      <h2 className="m-0 font-['Playfair_Display'] text-[clamp(30px,3vw,44px)] font-normal leading-tight tracking-[-0.035em] text-[var(--color-smart-blue-950)]">
        {t(title)}
      </h2>
    </div>
    {to && (
      <Link
        className="inline-flex items-center gap-2 rounded-full border border-[rgba(19,31,52,0.08)] bg-white/60 px-3 py-2 text-[12px] font-bold text-[var(--color-smart-blue-950)] shadow-[0_8px_18px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(19,31,52,0.16)]"
        to={to}
      >
        {t(link)}
        <ArrowRight size={17} />
      </Link>
    )}
  </div>
  );
};
