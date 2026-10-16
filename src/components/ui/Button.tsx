import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'dark' | 'light' | 'outline' | 'ghost' | 'teal';
  children: ReactNode;
};

export const Button = ({
  variant = 'dark',
  className = '',
  children,
  title,
  'aria-label': ariaLabel,
  ...props
}: ButtonProps) => {
  const { t } = useTranslation();
  const variants = {
    dark: 'bg-[linear-gradient(135deg,var(--color-smart-blue-700),var(--color-smart-blue-950))] text-white shadow-[0_12px_25px_rgba(11,23,51,0.22)] hover:-translate-y-0.5 hover:shadow-[0_18px_32px_rgba(11,23,51,0.26)]',
    light: 'bg-[var(--color-parchment-50)] text-[var(--color-smart-blue-950)] shadow-[0_8px_20px_rgba(15,23,42,0.04)] hover:bg-[var(--color-parchment-100)]',
    outline:
      'border border-[rgba(19,31,52,0.12)] bg-white/70 text-[var(--color-smart-blue-950)] hover:border-[rgba(19,31,52,0.18)] hover:bg-white',
    ghost:
      'bg-transparent text-[var(--color-smart-blue-800)] hover:bg-[rgba(78,136,255,0.06)] hover:text-[var(--color-black-700)]',
    teal: 'bg-[var(--color-black-900)] text-white shadow-[0_10px_24px_rgba(8,61,59,0.16)] hover:-translate-y-0.5 hover:bg-[var(--color-black-800)] hover:shadow-[0_14px_28px_rgba(8,61,59,0.2)]',
  } as const;

  return (
    <button
      className={`inline-flex items-center justify-center gap-[11px] rounded-[12px] border border-transparent px-[19px] py-[13px] text-[12px] font-bold tracking-[0.015em] whitespace-nowrap transition-all duration-200 ${variants[variant]} ${className}`}
      title={title ? t(title) : undefined}
      aria-label={ariaLabel ? t(ariaLabel) : undefined}
      {...props}
    >
      {typeof children === 'string' ? t(children) : children}
    </button>
  );
};
