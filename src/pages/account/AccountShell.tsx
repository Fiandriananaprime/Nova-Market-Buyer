import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  CreditCard,
  LayoutGrid,
  LockKeyhole,
  MapPin,
  Settings2,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Button, PageTitle } from '../../components/ui';
import { accountApi, NovaApiError } from '../../lib/api';
import type { User } from '../../lib/types';
import { useShop } from '../../components/ui';
import { useTranslation } from 'react-i18next';

const accountNav = [
  { title: 'overview', path: '/account', icon: LayoutGrid },
  { title: 'profile', path: '/account/profile', icon: UserRound },
  { title: 'addresses', path: '/account/addresses', icon: MapPin },
  { title: 'payments', path: '/account/payments', icon: CreditCard },
  { title: 'preferences', path: '/account/preferences', icon: Settings2 },
  { title: 'security', path: '/account/security', icon: LockKeyhole },
  { title: 'privacy', path: '/account/privacy', icon: ShieldCheck },
];

export const AccountShell = () => {
  const { t } = useTranslation();
  const { notify } = useShop();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    accountApi
      .profile()
      .then((user) => {
        if (active) setProfile(user);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof NovaApiError && error.status === 401) {
          navigate('/auth/login', { replace: true });
          return;
        }
        setLoadError(error instanceof Error ? error.message : 'Impossible de charger votre compte');
        notify(
          error instanceof Error
            ? error.message
            : 'Impossible de charger votre compte',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [navigate, notify, retry]);
  if (loading) {
    return (
      <div className="mx-auto w-[calc(100%-40px)] max-w-[1360px] py-16" role="status" aria-live="polite">
        <span className="sr-only">{t('Chargement de votre compte...')}</span>
        <div className="h-9 w-52 animate-pulse rounded-lg bg-[var(--color-parchment-200)]" />
        <div className="mt-8 grid gap-6 md:grid-cols-[260px_minmax(0,1fr)]">
          <div className="h-64 animate-pulse rounded-2xl bg-[var(--color-parchment-100)]" />
          <div className="h-80 animate-pulse rounded-2xl bg-[var(--color-parchment-100)]" />
        </div>
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="mx-auto w-[calc(100%-40px)] max-w-[1360px] py-16">
        <div className="max-w-xl rounded-2xl border border-[var(--color-parchment-200)] bg-white p-8 shadow-[0_12px_32px_var(--color-shadow-soft)]">
          <div className="mb-4 grid size-12 place-items-center rounded-full bg-[var(--color-parchment-100)] text-[var(--color-smart-blue-950)]"><UserRound size={22} /></div>
          <h1 className="font-['Playfair_Display'] text-3xl">{t('account:shell.title')}</h1>
          <p className="mt-2 text-sm leading-6 text-[var(--color-ink-muted)]">{loadError || t('account:shell.unavailable')}</p>
          <Button className="mt-6" onClick={() => setRetry((value) => value + 1)}>{t('account:shell.retry')}</Button>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto w-[calc(100%-40px)] max-w-[1360px] pt-12 pb-24 max-[600px]:w-[calc(100%-32px)] max-[600px]:pt-8">
      <PageTitle
        eyebrow="VOTRE ESPACE"
        title="Mon compte"
        description="Toutes vos informations, à votre façon."
      />
      <div className="grid grid-cols-[260px_minmax(0,1fr)] items-start gap-8 max-[800px]:grid-cols-1">
        <aside className="overflow-hidden rounded-2xl border border-[var(--color-parchment-200)] bg-white shadow-[0_12px_32px_var(--color-shadow-soft)]">
          <div className="flex items-center gap-3 bg-[linear-gradient(135deg,var(--color-parchment-50),white)] p-5">
            <div className="grid size-12 flex-none place-items-center rounded-full bg-[var(--color-tropical-teal-100)] font-bold text-[var(--color-smart-blue-950)] ring-4 ring-white">
              {profile.avatarUrl ? (
                <img className="size-full rounded-full object-cover" src={profile.avatarUrl} alt="" />
              ) : (
                `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase() || <UserRound size={18} />
              )}
            </div>
            <span className="min-w-0">
              <strong className="block truncate text-[13px]">
                {profile.firstName} {profile.lastName}
              </strong>
              <small className="block truncate text-[11px] text-[var(--color-ink-subtle)]">
                {profile.email}
              </small>
            </span>
          </div>
          <nav aria-label={t('account:shell.navigation')} className="flex flex-col gap-1 p-3 max-[800px]:flex-row max-[800px]:overflow-x-auto">
            {accountNav.map(({ title, path, icon: Icon }) => (
              <NavLink key={path} to={path} end={path === '/account'} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-smart-blue-700)] max-[800px]:flex-none ${isActive ? 'bg-[var(--color-smart-blue-950)] text-white' : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-50)] hover:text-[var(--color-smart-blue-950)]'}`}>
                <Icon size={18} className="flex-none" />
                {t(`account:shell.nav.${title}`)}
                <ChevronRight className="ml-auto flex-none max-[800px]:hidden" size={16} />
              </NavLink>
            ))}
          </nav>
        </aside>
        <section className="min-w-0">
          <Outlet context={{ profile, setProfile }} />
        </section>
      </div>
    </div>
  );
};
