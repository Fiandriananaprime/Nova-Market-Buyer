import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import loginImage from '../../imports/login.jpg';
import largeLogo from '../../imports/LargeNova.png';
import novaSign from '../../imports/NovaSign.png';
import { Button, Field, useShop } from '../../components/ui';
import { AUTH_STATE_CHANGED_EVENT, authApi, NovaApiError } from '../../lib/api';
import { WICKER_BASKET_WARMUP_EVENT } from '../../lib/wickerBasketModel';
import { useTranslation } from 'react-i18next';

const OAUTH_ERROR_KEYS: Record<string, string> = {
  oauth_denied: 'La connexion externe a été annulée.',
  OAUTH_ACCOUNT_EXISTS:
    'Un compte existe déjà avec cet e-mail. Connectez-vous avec votre méthode habituelle.',
  OAUTH_ACCOUNT_INACTIVE: 'Ce compte est désactivé.',
  OAUTH_EMAIL_REQUIRED:
    'Le fournisseur n’a pas partagé votre adresse e-mail.',
  OAUTH_NOT_CONFIGURED:
    'La connexion externe n’est pas disponible pour le moment.',
};

const oauthErrorKey = (code: string) =>
  OAUTH_ERROR_KEYS[code] ?? 'La connexion externe a échoué. Réessayez.';

const GoogleIcon = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.75h3.56c2.08-1.92 3.28-4.74 3.28-8.08Z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.67l-3.56-2.75c-.98.66-2.24 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
    <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.5 10.5 0 0 0 12 1 11 11 0 0 0 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" />
  </svg>
);

const FacebookIcon = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24">
    <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.68.23 2.68.23V7.8h-1.51c-1.49 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12Z" />
  </svg>
);

const BrandMark = ({ compact = false }: { compact?: boolean }) => (
  <img
    src={largeLogo}
    alt="NovaMarket"
    className={`w-auto object-contain ${compact ? 'h-7' : 'h-8'}`}
  />
);

export const AuthPage = ({
  mode,
}: {
  mode: 'login' | 'register' | 'forgot' | 'verify-email' | 'verify-phone';
}) => {
  const { t } = useTranslation();
  const { notify } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const [contact, setContact] = useState<'email' | 'phone'>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const code = new URLSearchParams(location.search).get('oauth_error');
    if (!code) return;
    notify(t(oauthErrorKey(code)));
    navigate('/auth/login', { replace: true });
  }, [location.search, navigate, notify, t]);

  const title = t({
    login: 'Heureux de vous revoir.',
    register: "Bienvenue dans l'aventure.",
    forgot: 'Retrouvons votre compte.',
    'verify-email': 'Vérifiez votre e-mail.',
    'verify-phone': 'Vérifiez votre numéro.',
  }[mode]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const form = new FormData(event.currentTarget);
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await authApi.login({
          identifier: String(form.get('identifier')).trim(),
          password: String(form.get('password')),
        });
        window.dispatchEvent(new Event(AUTH_STATE_CHANGED_EVENT));
        window.dispatchEvent(new Event(WICKER_BASKET_WARMUP_EVENT));
        notify('Connexion réussie');
        navigate('/');
      } else if (mode === 'register') {
        const contactValue = String(form.get('contact')).trim();
        await authApi.register({
          firstName: String(form.get('firstName')).trim(),
          lastName: String(form.get('lastName')).trim(),
          password: String(form.get('password')),
          ...(contact === 'email'
            ? { email: contactValue }
            : { phone: contactValue }),
        });
        notify('Compte créé. Vérifiez votre contact.');
        navigate(
          contact === 'email'
            ? '/auth/verify-email'
            : '/auth/verify-phone',
        );
      } else if (mode === 'forgot') {
        await authApi.forgotPassword(String(form.get('identifier')).trim());
        setInfo(t('Si un compte correspond à ces informations, les instructions ont été envoyées.'));
        notify('Instructions envoyées si le compte existe');
      } else {
        await (
          mode === 'verify-email'
            ? authApi.verifyEmail
            : authApi.verifyPhone
        )(String(form.get('code')).trim());
        notify('Vérification réussie');
        navigate('/auth/login');
      }
    } catch (caught) {
      const message =
        caught instanceof NovaApiError
          ? mode === 'login' && caught.code === 'INVALID_CREDENTIALS'
            ? 'E-mail, téléphone ou mot de passe incorrect.'
            : caught.message
          : 'Impossible de contacter le serveur';
      setError(message);
      notify(message);
    } finally {
      setSubmitting(false);
    }
  };

  const submitLabel =
    mode === 'login'
      ? 'Se connecter'
      : mode === 'register'
        ? 'Créer mon compte'
        : mode === 'forgot'
          ? 'Envoyer les instructions'
          : 'Vérifier le code';

  const isAuthForm = mode === 'login' || mode === 'register';

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[var(--color-surface)] lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      {/* Brand panel (desktop) */}
      <aside className="relative hidden min-h-[100dvh] flex-col justify-between overflow-hidden bg-[var(--color-smart-blue-950)] p-10 text-white lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(11,23,51,0.55) 0%, rgba(11,23,51,0.35) 40%, rgba(11,23,51,0.82) 100%), linear-gradient(120deg, rgba(8,61,59,0.55) 0%, rgba(8,61,59,0.1) 55%), url("${loginImage}")`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-24 size-80 rounded-full bg-[var(--color-tropical-teal-400)]/20 blur-3xl"
        />

        <div className="relative z-10 flex items-center gap-3">
          <span className="inline-flex items-center rounded-2xl bg-white px-3 py-2 shadow-[0_12px_30px_-12px_rgba(0,0,0,0.45)]">
            <img src={largeLogo} alt="NovaMarket" className="h-8 w-auto object-contain" />
          </span>
        </div>

        <div className="relative z-10 max-w-[460px]">
          <h2 className="font-['Playfair_Display'] text-[clamp(32px,3.2vw,48px)] leading-[1.08] font-normal text-white">
            {t('Votre prochaine découverte commence ici.')}
          </h2>
          <p className="mt-5 max-w-[380px] text-sm leading-7 text-white/75">
            Un marché de belles choses, de belles rencontres et de nouvelles
            histoires.
          </p>

          <ul className="mt-8 space-y-3">
            {[
              { icon: Truck, label: t('Suivez vos commandes en temps réel') },
              { icon: Heart, label: t('Retrouvez vos favoris sur tous vos appareils') },
              { icon: ShieldCheck, label: t('Paiement sécurisé et boutiques vérifiées') },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-[13px] text-white/85">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-white">
                  <Icon size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0 break-words">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4">
          <p className="text-[11px] text-white/50">
            © {new Date().getFullYear()} Nova Market
          </p>
          <span className="inline-flex items-center rounded-xl bg-white/90 px-2.5 py-1.5">
            <img src={novaSign} alt="" aria-hidden="true" className="h-6 w-auto object-contain" />
          </span>
        </div>
      </aside>

      {/* Form panel */}
      <div className="flex min-h-[100dvh] min-w-0 flex-col px-4 py-5 sm:px-8 sm:py-8 lg:px-10 xl:px-16">
        <div className="flex items-center justify-between gap-3 lg:hidden">
          <Link to="/" aria-label={t('Retour à la boutique')}>
            <BrandMark compact />
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-parchment-200)] px-3 text-[11px] font-bold text-[var(--color-ink-muted)]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            {t('Retour à la boutique')}
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-6 sm:py-8">
          <Link
            to="/"
            className="mb-6 hidden min-h-10 items-center gap-2 self-start text-xs font-semibold text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-smart-blue-950)] lg:inline-flex"
          >
            <ArrowLeft size={15} aria-hidden="true" /> {t('Retour à la boutique')}
          </Link>

          <div className="w-full min-w-0 rounded-3xl border border-[var(--color-border-soft)] bg-white p-5 shadow-[0_24px_60px_-24px_rgba(11,23,51,0.22)] sm:p-8">
            <span className="mb-2 block font-[Manrope] text-[10px] font-extrabold tracking-[0.19em] text-smart-blue-600 uppercase">
              {t('MON ESPACE NOVAMARKET')}
            </span>
            <h1 className="font-['Playfair_Display'] text-[clamp(28px,3.2vw,38px)] leading-[1.12] font-normal break-words text-[var(--color-smart-blue-950)]">
              {title}
            </h1>
            <p className="mt-3 text-[13px] leading-6 text-[var(--color-ink-muted)]">
              {mode === 'login'
                ? 'Connectez-vous pour retrouver toutes vos découvertes.'
                : mode === 'register'
                  ? 'Créez votre espace en quelques instants.'
                  : 'Nous vous accompagnons à chaque étape.'}
            </p>

            {isAuthForm && (
              <div className="mt-6">
                <div className="grid gap-2.5">
                  {(
                    [
                      ['google', 'Continuer avec Google', GoogleIcon],
                      ['facebook', 'Continuer avec Facebook', FacebookIcon],
                    ] as const
                  ).map(([provider, label, Icon]) => (
                    <a
                      key={provider}
                      href={authApi.oauthStartUrl(provider, {
                        successRedirect: `${window.location.origin}/`,
                        failureRedirect: `${window.location.origin}/auth/login`,
                      })}
                      className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--color-parchment-200)] bg-white px-4 py-2.5 text-[12px] font-bold text-[var(--color-smart-blue-950)] no-underline transition-colors hover:border-[var(--color-smart-blue-500)] hover:bg-[var(--color-smart-blue-50)]"
                    >
                      <Icon />
                      <span className="min-w-0 truncate">{t(label)}</span>
                    </a>
                  ))}
                </div>
                <div className="my-5 flex items-center gap-3 text-[10px] font-extrabold tracking-[0.15em] text-[var(--color-ink-subtle)] uppercase">
                  <span className="h-px flex-1 bg-[var(--color-parchment-200)]" />
                  <span>{t('ou')}</span>
                  <span className="h-px flex-1 bg-[var(--color-parchment-200)]" />
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate={false} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 font-semibold text-red-700"
                >
                  {error}
                </div>
              )}
              {info && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-5 font-semibold text-emerald-800"
                >
                  {info}
                </div>
              )}

              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Prénom" name="firstName" autoComplete="given-name" required />
                    <Field label="Nom" name="lastName" autoComplete="family-name" required />
                  </div>
                  <div
                    className="flex gap-6 border-b border-[var(--color-parchment-200)]"
                    role="tablist"
                    aria-label={t('Moyen de contact')}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={contact === 'email'}
                      className={`-mb-px border-0 border-b-2 bg-transparent px-0 py-2.5 text-[12px] font-bold transition-colors ${
                        contact === 'email'
                          ? 'border-[var(--color-smart-blue-950)] text-[var(--color-smart-blue-950)]'
                          : 'border-transparent text-[var(--color-ink-subtle)] hover:text-[var(--color-smart-blue-950)]'
                      }`}
                      onClick={() => setContact('email')}
                    >
                      E-mail
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={contact === 'phone'}
                      className={`-mb-px border-0 border-b-2 bg-transparent px-0 py-2.5 text-[12px] font-bold transition-colors ${
                        contact === 'phone'
                          ? 'border-[var(--color-smart-blue-950)] text-[var(--color-smart-blue-950)]'
                          : 'border-transparent text-[var(--color-ink-subtle)] hover:text-[var(--color-smart-blue-950)]'
                      }`}
                      onClick={() => setContact('phone')}
                    >
                      Téléphone
                    </button>
                  </div>
                </>
              )}

              {mode === 'login' && (
                <Field
                  label="E-mail ou téléphone"
                  name="identifier"
                  placeholder="vous@exemple.mg ou +261..."
                  autoComplete="username"
                  required
                />
              )}
              {mode === 'register' && (
                <Field
                  label={
                    contact === 'email' ? 'Adresse e-mail' : 'Numéro de téléphone'
                  }
                  name="contact"
                  type={contact === 'email' ? 'email' : 'tel'}
                  autoComplete={contact === 'email' ? 'email' : 'tel'}
                  required
                />
              )}
              {mode === 'forgot' && (
                <Field label="E-mail ou téléphone" name="identifier" autoComplete="username" required />
              )}
              {mode.startsWith('verify') && (
                <Field
                  label="Code de vérification"
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  minLength={4}
                  maxLength={10}
                  required
                />
              )}

              {isAuthForm && (
                <div className="relative">
                  <Field
                    label="Mot de passe"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    minLength={8}
                    required
                    className="pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? t('Masquer le mot de passe') : t('Afficher le mot de passe')}
                    aria-pressed={showPassword}
                    className="absolute right-1.5 bottom-1.5 grid size-9 place-items-center rounded-lg text-[var(--color-ink-subtle)] transition-colors hover:bg-[var(--color-parchment-50)] hover:text-[var(--color-smart-blue-950)]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              )}

              {mode === 'login' && (
                <div className="flex justify-end">
                  <Link
                    className="inline-flex min-h-9 items-center text-[11px] font-bold text-[var(--color-smart-blue-700)] hover:underline"
                    to="/auth/forgot"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
              )}

              <Button
                className="mt-1 w-full"
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                    {mode === 'login' ? 'Connexion...' : 'Envoi...'}
                  </>
                ) : (
                  <>
                    {submitLabel}
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 border-t border-[var(--color-border-soft)] pt-5 text-center text-[12px] text-[var(--color-ink-muted)]">
              {mode === 'login' ? (
                <>
                  Pas encore de compte ?{' '}
                  <Link className="font-bold text-[var(--color-smart-blue-700)] hover:underline" to="/auth/register">
                    {t('Créer un compte')}
                  </Link>
                </>
              ) : (
                <>
                  Vous avez déjà un compte ?{' '}
                  <Link className="font-bold text-[var(--color-smart-blue-700)] hover:underline" to="/auth/login">
                    {t('Se connecter')}
                  </Link>
                </>
              )}
            </div>

            {isAuthForm && (
              <p className="mt-3 text-center text-[12px] leading-5 text-[var(--color-ink-muted)]">
                Vous souhaitez vendre ?{' '}
                <Link
                  className="font-bold text-[var(--color-black-800)] underline underline-offset-2"
                  to="/auth/register-seller"
                >
                  Découvrir le parcours vendeur
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
