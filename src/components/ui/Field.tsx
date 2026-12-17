import type { InputHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';

export const Field = ({
  label,
  placeholder,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) => {
  const { t } = useTranslation();
  return (
    <label className="flex min-w-0 flex-col gap-[7px] text-[11px] font-bold text-[var(--color-ink-muted)]">
      <span>{t(label)}</span>
      <input
        className="w-full rounded-[2px] border border-[var(--color-parchment-200)] bg-white px-[13px] py-3 text-[12px] text-[var(--color-smart-blue-950)] outline-none focus:border-[var(--color-smart-blue-500)]"
        placeholder={placeholder ? t(placeholder) : undefined}
        {...props}
      />
    </label>
  );
};
