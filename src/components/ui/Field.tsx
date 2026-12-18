import { useId, type InputHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';

export const Field = ({
  label,
  placeholder,
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) => {
  const { t } = useTranslation();
  const id = useId();
  return (
    <label
      htmlFor={props.id ?? id}
      className="flex min-w-0 flex-col gap-[7px] text-[11px] font-bold text-[var(--color-ink-muted)]"
    >
      <span>{t(label)}</span>
      <input
        id={props.id ?? id}
        className={`min-h-11 w-full rounded-xl border border-[var(--color-parchment-200)] bg-white px-[13px] py-3 text-[13px] text-[var(--color-smart-blue-950)] outline-none transition-colors placeholder:text-[var(--color-ink-faint)] focus:border-[var(--color-smart-blue-500)] focus:ring-2 focus:ring-[rgba(78,136,255,0.18)] disabled:cursor-not-allowed disabled:bg-[var(--color-parchment-50)] disabled:opacity-70 ${className}`}
        placeholder={placeholder ? t(placeholder) : undefined}
        {...props}
      />
    </label>
  );
};
