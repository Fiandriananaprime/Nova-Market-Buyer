import type { ReactNode, SelectHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';

export const Select = ({
  label,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  children: ReactNode;
}) => {
  const { t } = useTranslation();
  return (
    <label className="flex min-w-0 flex-col gap-[7px] text-[11px] font-bold text-[var(--color-ink-muted)]">
      <span>{t(label)}</span>
      <select
        className="w-full rounded-[2px] border border-[var(--color-parchment-200)] bg-white px-[13px] py-3 text-[12px] text-[var(--color-smart-blue-950)] outline-none focus:border-[var(--color-smart-blue-500)]"
        {...props}
      >
        {children}
      </select>
    </label>
  );
};
