import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CircleCheck,
  Heart,
  Home,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react';
import logo from '../imports/NovaLogoPng.png';
import signature from '../imports/NovaSign.png';
import { useShop } from './ShopContext';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LangContext';
import {
  AUTH_STATE_CHANGED_EVENT,
  authApi,
  NovaApiError,
} from '../lib/api';
import {
  isWickerBasketModelLoaded,
  WICKER_BASKET_WARMUP_EVENT,
} from '../lib/wickerBasketModel';
import { NovaLoader } from './ui/NovaLoader';

const navLinkClass =
  'relative flex h-full items-center whitespace-nowrap text-[13px] font-bold text-[var(--color-ink-navigation)] transition-all duration-200 hover:text-[var(--color-smart-blue-950)] [&.active]:text-[var(--color-smart-blue-950)] [&.active]:after:absolute [&.active]:after:right-0 [&.active]:after:bottom-0 [&.active]:after:left-0 [&.active]:after:h-0.5 [&.active]:after:bg-[var(--color-smart-blue-700)] [&.active]:after:rounded-full';

export const AppShell = () => {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { cart, favorites, notifications, toast, notify } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const unread = notifications.filter((n) => !n.read).length;
  const [mobileMenu, setMobileMenu] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const showInitialLoader =
    authenticated === null && !isWickerBasketModelLoaded();
  const [draftSearch, setDraftSearch] = useState(search);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const submitSearch = (value: string) => {
    const next = value.trim();
    if (location.pathname === '/explore') {
      const nextParams = new URLSearchParams(params);
      if (next) nextParams.set('search', next);
      else nextParams.delete('search');
      setParams(nextParams);
    } else {
      navigate(next ? `/explore?search=${encodeURIComponent(next)}` : '/explore');
    }
    setMobileMenu(false);
  };

  useEffect(() => {
    setDraftSearch(search);
  }, [search]);

  useEffect(() => {
    setMobileMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenu(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenu]);

  useEffect(() => {
    let active = true;
    let authRequestId = 0;
    const refreshAuthentication = () => {
      const requestId = ++authRequestId;
      authApi
        .me()
        .then(() => {
          if (active && requestId === authRequestId) {
            setAuthenticated(true);
            window.dispatchEvent(new Event(WICKER_BASKET_WARMUP_EVENT));
          }
        })
        .catch((error: unknown) => {
          if (!active || requestId !== authRequestId) return;
          setAuthenticated(false);
          if (!(error instanceof NovaApiError && error.status === 401)) {
            notify(
              error instanceof Error
                ? error.message
                : "Impossible de vérifier votre session",
            );
          }
        });
    };

    window.addEventListener(AUTH_STATE_CHANGED_EVENT, refreshAuthentication);
    refreshAuthentication();
    return () => {
      active = false;
      window.removeEventListener(
        AUTH_STATE_CHANGED_EVENT,
        refreshAuthentication,
      );
    };
  }, [notify]);

  const mobileLinks: Array<[string, string]> = [
    [t('common:nav.home'), '/'],
    [t('common:nav.explore'), '/explore'],
    [t('common:nav.categories'), '/categories'],
    [t('common:nav.stores'), '/stores'],
    [t('common:nav.orders'), '/orders'],
    [t('common:nav.favorites'), '/favorites'],
    [t('common:nav.notifications'), '/notifications'],
    ...(authenticated === null
      ? []
      : [[
          authenticated ? t('common:nav.account') : t('common:nav.signIn'),
          authenticated ? '/account' : '/auth/login',
        ] as [string, string]]),
  ];

  return (
    <div className="overflow-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:rounded-xl focus:bg-[var(--color-smart-blue-950)] focus:px-4 focus:py-3 focus:text-xs focus:font-bold focus:text-white"
      >
        {t('Aller au contenu principal')}
      </a>
      {showInitialLoader && (
        <div className="model-warmup-overlay">
          <NovaLoader
            size={112}
            label={t('common:modelLoading.label')}
            className="model-warmup-overlay__loader"
          />
          <p>{t('common:modelLoading.message')}</p>
        </div>
      )}
      <header className="sticky top-0 z-30 border-b border-[rgba(19,31,52,0.09)] bg-[rgba(255,253,251,0.82)] shadow-[0_10px_28px_rgba(15,23,42,0.06)] backdrop-blur-xl">
        <div className="mx-auto flex h-[80px] w-[calc(100%-64px)] max-w-[1360px] items-center gap-[clamp(16px,3vw,54px)] max-[1100px]:w-[calc(100%-40px)] max-[800px]:h-[68px]">
          <Link
            to="/"
            className="flex h-[20px] w-[56px] flex-none items-center max-[800px]:w-[64px]"
            aria-label={t('common:nav.home')}
          >
            <img src={logo} alt="NovaMarket" className="h-auto w-full transition-transform duration-300 hover:scale-[1.03]" />
          </Link>
          <nav
            className="flex h-full items-center gap-[33px] max-[960px]:gap-[20px] max-[800px]:hidden"
            aria-label={t('common:nav.main')}
          >
            <NavLink className={navLinkClass} to="/" end>
              {t('common:nav.home')}
            </NavLink>
            <NavLink className={navLinkClass} to="/explore">{t('common:nav.explore')}</NavLink>
            <NavLink className={navLinkClass} to="/categories">{t('common:nav.categories')}</NavLink>
            <NavLink className={navLinkClass} to="/stores">{t('common:nav.stores')}</NavLink>
          </nav>
          <form
            role="search"
            className="hidden h-[44px] max-h-[44px] min-w-0 max-w-[680px] flex-1 items-center overflow-hidden rounded-xl border border-smart-blue-900 bg-white/80 pl-[15px] focus-within:border-[var(--color-smart-blue-500)] focus-within:ring-2 focus-within:ring-[rgba(78,136,255,0.15)] min-[700px]:flex"
            onSubmit={(e) => {
              e.preventDefault();
              submitSearch(draftSearch);
            }}
          >
            <input
              value={draftSearch}
              onChange={(e) => setDraftSearch(e.target.value)}
              placeholder={t('Que recherchez-vous ?')}
              aria-label={t('Recherche')}
              className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2 text-[13px] outline-none placeholder:text-[var(--color-ink-faint)]"
            />
            <button
              type="submit"
              aria-label={t('common:actions.search')}
              className="flex h-full aspect-square flex-none items-center justify-center bg-[linear-gradient(135deg,var(--color-smart-blue-700),var(--color-smart-blue-950))] text-white transition-opacity hover:opacity-90"
            >
              <Search size={19} />
            </button>
          </form>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <select
              aria-label={t('common:language.label')}
              value={language}
              onChange={(event) => setLanguage(event.target.value as 'fr' | 'mg' | 'en')}
              className="hidden h-10 rounded-full border border-[rgba(19,31,52,0.1)] bg-white/70 px-2.5 text-[11px] font-semibold text-[var(--color-smart-blue-950)] outline-none focus:border-[var(--color-smart-blue-500)] min-[420px]:block"
            >
              <option value="fr">FR</option>
              <option value="mg">MG</option>
              <option value="en">EN</option>
            </select>
            <Link
              className="relative hidden size-10 place-items-center rounded-full border border-[rgba(19,31,52,0.08)] bg-white/70 text-[var(--color-smart-blue-950)] transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--color-black-700)] min-[900px]:grid"
              to="/favorites"
              aria-label={t('common:nav.favorites')}
            >
              <Heart size={19} fill={favorites.length ? 'currentColor' : 'none'} />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 grid size-[16px] place-items-center rounded-full bg-[var(--color-parchment-500)] text-[9px] font-bold text-white">
                  {favorites.length}
                </span>
              )}
            </Link>
            <Link
              className="relative hidden size-10 place-items-center rounded-full border border-[rgba(19,31,52,0.08)] bg-white/70 text-[var(--color-smart-blue-950)] transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--color-black-700)] min-[900px]:grid"
              to="/notifications"
              aria-label={t('common:nav.notifications')}
            >
              <Bell size={19} />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 grid min-w-[16px] place-items-center rounded-full bg-[var(--color-smart-blue-600)] px-1 text-[9px] font-bold text-white">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </Link>
            <Link
              className="relative grid size-10 place-items-center rounded-full border border-[rgba(19,31,52,0.08)] bg-white/70 text-[var(--color-smart-blue-950)] transition-all duration-200 hover:-translate-y-0.5 hover:text-[var(--color-black-700)]"
              to="/cart"
              aria-label={t('common:nav.cartCount', { count })}
            >
              <ShoppingBag size={19} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 grid min-w-[16px] place-items-center rounded-full bg-[var(--color-smart-blue-600)] px-1 text-[9px] font-bold text-white shadow-md">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link>
            {authenticated !== null && (
              <Link
                className="hidden items-center gap-2.5 rounded-full border border-[rgba(19,31,52,0.09)] bg-[rgba(255,255,255,0.7)] px-[15px] py-2.5 text-[12px] font-bold whitespace-nowrap text-[var(--color-smart-blue-950)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(19,31,52,0.2)] min-[900px]:flex"
                to={authenticated ? '/account' : '/auth/login'}
              >
                <UserRound size={18} />
                <span>{authenticated ? t('common:nav.account') : t('common:nav.signIn')}</span>
              </Link>
            )}
            <button
              type="button"
              className="relative grid size-10 place-items-center rounded-full border border-[rgba(19,31,52,0.08)] bg-white/70 p-0 text-[var(--color-smart-blue-950)] hover:text-[var(--color-black-700)] min-[800px]:hidden"
              aria-label={t('common:nav.openMenu')}
              aria-expanded={mobileMenu}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {mobileMenu && (
        <div className="fixed inset-0 z-[70] min-[800px]:hidden" id="mobile-navigation">
          <button
            type="button"
            aria-label={t('common:actions.close')}
            className="absolute inset-0 bg-[rgba(11,23,51,0.42)] backdrop-blur-[2px]"
            onClick={() => setMobileMenu(false)}
          />
          <nav
            className="absolute top-0 right-0 flex h-full w-[min(360px,88vw)] flex-col bg-white shadow-[-20px_0_60px_rgba(11,23,51,0.22)]"
            aria-label={t('common:nav.main')}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-parchment-100)] px-5 py-4">
              <img src={logo} alt="NovaMarket" className="h-5 w-14 object-contain" />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMobileMenu(false)}
                aria-label={t('common:actions.close')}
                className="grid size-10 place-items-center rounded-full border border-[rgba(19,31,52,0.08)] text-[var(--color-smart-blue-950)]"
              >
                <X size={20} />
              </button>
            </div>
            <form
              role="search"
              className="flex h-11 items-center overflow-hidden rounded-xl border border-smart-blue-900/30 bg-white mx-5 mt-4 pl-3 focus-within:border-[var(--color-smart-blue-500)]"
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(draftSearch);
              }}
            >
              <input
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder={t('Que recherchez-vous ?')}
                aria-label={t('Recherche')}
                className="min-w-0 flex-1 border-0 bg-transparent py-2 text-[13px] outline-none"
              />
              <button
                type="submit"
                aria-label={t('common:actions.search')}
                className="flex h-full aspect-square items-center justify-center bg-[linear-gradient(135deg,var(--color-smart-blue-700),var(--color-smart-blue-950))] text-white"
              >
                <Search size={18} />
              </button>
            </form>
            <div className="mt-4 flex-1 overflow-y-auto px-3 pb-4">
              {mobileLinks.map(([label, path]) => (
                <NavLink
                  key={path}
                  to={path}
                  end={path === '/'}
                  onClick={() => setMobileMenu(false)}
                  className={({ isActive }) =>
                    `flex min-h-12 items-center justify-between rounded-xl px-3 text-[13px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-[var(--color-parchment-50)] text-[var(--color-smart-blue-950)]'
                        : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-parchment-50)]'
                    }`
                  }
                >
                  {label}
                  <ArrowRight size={16} />
                </NavLink>
              ))}
            </div>
            <div className="border-t border-[var(--color-parchment-100)] px-5 py-4">
              <label className="flex items-center justify-between gap-3 text-xs font-semibold text-[var(--color-ink-muted)]">
                {t('common:language.label')}
                <select
                  value={language}
                  onChange={(event) => setLanguage(event.target.value as 'fr' | 'mg' | 'en')}
                  className="h-10 rounded-full border border-[rgba(19,31,52,0.12)] bg-white px-3 text-[11px] font-semibold text-[var(--color-smart-blue-950)]"
                >
                  <option value="fr">FR</option>
                  <option value="mg">MG</option>
                  <option value="en">EN</option>
                </select>
              </label>
            </div>
          </nav>
        </div>
      )}

      <main id="main-content" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <footer className="bg-[linear-gradient(180deg,#0b1733_0%,#091827_100%)] pt-[68px] pb-0 text-[var(--color-ink-footer)] max-[800px]:pb-[70px]">
        <div className="mx-auto grid w-[calc(100%-64px)] max-w-[1360px] grid-cols-[2.2fr_1fr_1fr_1.2fr] gap-[60px] pb-[60px] max-[1000px]:grid-cols-2 max-[1000px]:gap-10 max-[800px]:w-[calc(100%-40px)] max-[800px]:grid-cols-1 max-[800px]:gap-8">
          <div>
            <img className="w-[180px] rounded-[14px] bg-white/10 p-2 shadow-[0_18px_40px_rgba(0,0,0,0.2)]" src={logo} alt="NovaMarket" />
            <p className="mt-5 max-w-[290px] text-[13px] leading-[1.8] text-[var(--color-ink-footer-muted)]">
              Un marché d'idées, de découvertes et de belles histoires. Le
              meilleur de Madagascar, à portée de clic.
            </p>
            <img
              className="mt-[22px] w-[98px] rounded-[10px] bg-white p-2"
              src={signature}
              alt="Signature Nova"
            />
          </div>
          <div>
            <h3 className="mt-[3px] mb-6 text-[13px] font-bold uppercase tracking-[0.12em] text-white">{t('common:footer.discover')}</h3>
            <Link className="mb-[9px] block text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)] transition-colors hover:text-[var(--color-black-300)]" to="/explore">{t('common:nav.allProducts')}</Link>
            <Link className="mb-[9px] block text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)] transition-colors hover:text-[var(--color-black-300)]" to="/categories">{t('common:nav.categories')}</Link>
            <Link className="mb-[9px] block text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)] transition-colors hover:text-[var(--color-black-300)]" to="/stores">{t('common:nav.stores')}</Link>
            <Link className="mb-[9px] block text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)] transition-colors hover:text-[var(--color-black-300)]" to="/favorites">{t('common:nav.favorites')}</Link>
          </div>
          <div>
            <h3 className="mt-[3px] mb-6 text-[13px] font-bold uppercase tracking-[0.12em] text-white">{t('common:footer.mySpace')}</h3>
            <Link className="mb-[9px] block text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)] transition-colors hover:text-[var(--color-black-300)]" to={authenticated ? '/account' : '/auth/login'}>{authenticated ? t('common:nav.account') : t('common:nav.signIn')}</Link>
            <Link className="mb-[9px] block text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)] transition-colors hover:text-[var(--color-black-300)]" to="/orders">{t('common:nav.orders')}</Link>
            <Link className="mb-[9px] block text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)] transition-colors hover:text-[var(--color-black-300)]" to="/cart">{t('common:nav.cart')}</Link>
            <Link className="mb-[9px] block text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)] transition-colors hover:text-[var(--color-black-300)]" to="/notifications">{t('common:nav.notifications')}</Link>
          </div>
          <div>
            <h3 className="mt-[3px] mb-6 text-[13px] font-bold uppercase tracking-[0.12em] text-white">NovaMarket</h3>
            <p className="text-[12px] leading-[1.85] text-[var(--color-ink-footer-muted)]">{t('common:footer.mission')}</p>
            <span className="mt-4 flex items-center gap-[7px] text-[11px] text-[var(--color-ink-footer)]">
              <MapPin size={16} /> Antananarivo, Madagascar
            </span>
          </div>
        </div>
        <div className="mx-auto flex w-[calc(100%-64px)] max-w-[1360px] flex-wrap justify-between gap-2 border-t border-[var(--color-overlay-soft)] py-[22px] text-[10px] text-[var(--color-ink-footer-soft)] max-[800px]:w-[calc(100%-40px)]">
          <span>© 2026 NovaMarket. Pensé pour Madagascar.</span>
          <span>Shop · Compare · Trust</span>
        </div>
      </footer>
      <nav className="fixed right-0 bottom-0 left-0 z-40 hidden h-[70px] items-center justify-around border-t border-[var(--color-parchment-100)] bg-white/95 px-2 backdrop-blur-md pb-[env(safe-area-inset-bottom)] max-[800px]:flex" aria-label={t('Navigation mobile')}>
        {[
          [Home, t('common:nav.home'), '/'],
          [Search, t('common:nav.explore'), '/explore'],
          [Heart, t('common:nav.favorites'), '/favorites'],
          [ShoppingBag, t('common:nav.cart'), '/cart'],
          ...(authenticated === null
            ? []
            : [[UserRound, authenticated ? t('common:nav.account') : t('common:nav.signIn'), authenticated ? '/account' : '/auth/login']]),
        ].map(([Icon, label, path]) => {
          const I = Icon as LucideIcon;
          return (
            <NavLink
              className="relative flex min-h-12 min-w-12 flex-col items-center justify-center gap-1 text-[9px] text-[var(--color-ink-mobile)] [&.active]:font-bold [&.active]:text-[var(--color-smart-blue-950)]"
              key={path as string}
              to={path as string}
              end={path === '/'}
            >
              <I size={21} />
              <span>{label as string}</span>
              {path === '/cart' && count > 0 && (
                <i className="absolute top-0 right-[8px] grid min-w-[17px] place-items-center rounded-full bg-[var(--color-smart-blue-950)] px-1 text-[10px] text-white not-italic">
                  {count > 99 ? '99+' : count}
                </i>
              )}
              {path === '/favorites' && favorites.length > 0 && (
                <i className="absolute top-0 right-[8px] grid min-w-[17px] place-items-center rounded-full bg-[var(--color-parchment-500)] px-1 text-[10px] text-white not-italic">
                  {favorites.length}
                </i>
              )}
            </NavLink>
          );
        })}
      </nav>
      {toast && (
        <div className="fixed right-[25px] bottom-[27px] z-[100] flex max-w-[min(420px,calc(100vw-30px))] items-center gap-2.5 rounded-xl bg-[var(--color-smart-blue-950)] px-[19px] py-[15px] text-[12px] text-white shadow-[0_12px_35px_var(--color-shadow-strong)] max-[800px]:right-[15px] max-[800px]:bottom-[83px]" role="status" aria-live="polite">
          <CircleCheck size={18} className="flex-none" />
          {toast}
        </div>
      )}
    </div>
  );
};
