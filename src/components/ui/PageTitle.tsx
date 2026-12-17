import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

export const PageTitle = ({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) => {
  const { t } = useTranslation();
  return (
  <div className="mb-[33px] flex items-end justify-between gap-[25px]">
    <div>
      {eyebrow && (
        <div className="mb-2 font-['Manrope'] text-[10px] font-extrabold tracking-[0.19em] text-[var(--color-black-800)] uppercase">
          {t(eyebrow)}
        </div>
      )}
      <h1 className="m-0 font-['Playfair_Display'] text-[clamp(34px,3.5vw,51px)] font-normal leading-tight tracking-[-0.035em]">
        {t(title)}
      </h1>
      {description && (
        <p className="mt-3 mb-0 text-[13px] text-[var(--color-ink-muted)]">
          {t(description)}
        </p>
      )}
    </div>
    {action}
  </div>
  );
};
