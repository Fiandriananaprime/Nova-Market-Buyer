import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SellerOnboarding } from './components/SellerOnboarding';
import { SellerRegistrationForm } from './components/SellerRegistrationForm';

export const RegisterSeller = () => {
  const registrationRef = useRef<HTMLDivElement>(null);

  const scrollToRegistration = () => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches
      ? 'auto'
      : 'smooth';
    registrationRef.current?.scrollIntoView({ behavior, block: 'start' });
  };

  return (
    <main className="min-h-screen bg-[var(--color-surface-muted)]">
      <header className="border-b border-[var(--color-border-soft)] bg-[var(--color-surface)]">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 py-4 sm:px-8">
          <Link
            className="inline-flex min-h-11 items-center gap-2 text-xs font-bold text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-black-800)]"
            to="/"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Retour à la boutique
          </Link>
          <Link
            className="text-xs font-bold text-[var(--color-black-800)] hover:underline"
            to="/auth/login"
          >
            Déjà un compte ?
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1180px] px-5 py-10 sm:px-8 sm:py-14 lg:py-16">
        <SellerOnboarding onStartRegistration={scrollToRegistration} />
        <div className="mt-10 sm:mt-14" ref={registrationRef}>
          <SellerRegistrationForm />
        </div>
      </div>
    </main>
  );
};
