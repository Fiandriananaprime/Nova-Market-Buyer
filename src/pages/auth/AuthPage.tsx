import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import loginImage from '../../imports/login.jpg';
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

export const AuthPage = ({
  mode,
}: {
  mode: 'login' | 'register' | 'forgot' | 'verify-email' | 'verify-phone';
}) => {
  const { t } = useTranslation();
  const { notify } = useShop();
  const navigate = useNavigate();
  const location = useLocation();
  const [contact, setContact] = useState('email');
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
  return (
    <div className="grid min-h-screen grid-cols-[1.1fr_0.9fr] max-[800px]:grid-cols-1">
      <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[var(--color-smart-blue-950)] p-[clamp(25px,5vw,80px)] text-white max-[800px]:min-h-[360px] max-[800px]:p-5">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to bottom, transparent 56%, rgba(11,23,51,0.24) 72%, rgba(11,23,51,0.68) 88%, var(--color-smart-blue-950) 100%), radial-gradient(circle at top left, rgba(30,192,176,0.22), transparent 28%), linear-gradient(90deg, rgba(8,61,59,0.64) 0%, rgba(8,61,59,0.28) 36%, rgba(8,61,59,0.56) 100%), url("${loginImage}")`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        />
        <div className="relative z-10 max-w-[420px]">
          <span className="mb-3 block font-[Manrope] text-[10px] font-extrabold tracking-[0.19em] text-white uppercase">NOVA MARKETPLACE</span>
          <h2 className="mt-4 font-['Playfair_Display'] text-[clamp(30px,3.5vw,52px)] font-normal leading-[1.08] text-white">{t('Votre prochaine découverte commence ici.')}</h2>
          <p className="mt-5 max-w-[350px] text-[13px] leading-[1.8] text-[rgba(255,253,251,0.78)]">
            Un marché de belles choses, de belles rencontres et de nouvelles
            histoires.
          </p>
        </div>
      </div>
      <div className="flex min-h-screen flex-col px-[clamp(25px,8vw,130px)] py-8">
        <Link to="/" className="mb-10 inline-flex items-center gap-2 text-[11px] text-[var(--color-ink-muted)] hover:text-[var(--color-smart-blue-950)]">
          <ArrowLeft size={16} /> {t('Retour à la boutique')}
        </Link>
        <div className="m-auto w-full max-w-[470px]">
          <span className="mb-3 block font-[Manrope] text-[10px] font-extrabold tracking-[0.19em] text-smart-blue-600 uppercase">{t('MON ESPACE NOVAMARKET')}</span>
          <h1 className="mt-4 font-['Playfair_Display'] text-[clamp(34px,4vw,55px)] font-normal leading-[1.08]">{title}</h1>
          <p className="mt-4 text-[13px] text-[var(--color-ink-muted)]">
            {mode === 'login'
              ? 'Connectez-vous pour retrouver toutes vos découvertes.'
              : mode === 'register'
                ? 'Créez votre espace en quelques instants.'
                : 'Nous vous accompagnons à chaque étape.'}
          </p>
          {(mode === 'login' || mode === 'register') && (
            <div className="mb-6">
              <div className="grid gap-3">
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
                    className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[var(--color-parchment-200)] bg-white px-4 py-3 text-[12px] font-bold text-[var(--color-smart-blue-950)] no-underline transition-colors hover:border-[var(--color-smart-blue-950)]"
                  >
                    <Icon />
                    <span>{t(label)}</span>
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
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              try {
                if (mode === 'login') {
                  await authApi.login({
                    identifier: String(form.get('identifier')),
                    password: String(form.get('password')),
                  });
                  window.dispatchEvent(new Event(AUTH_STATE_CHANGED_EVENT));
                  window.dispatchEvent(new Event(WICKER_BASKET_WARMUP_EVENT));
                  notify('Connexion réussie');
                  navigate('/');
                } else if (mode === 'register') {
                  const contactValue = String(form.get('contact'));
                  await authApi.register({
                    firstName: String(form.get('firstName')),
                    lastName: String(form.get('lastName')),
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
                  await authApi.forgotPassword(String(form.get('identifier')));
                  notify('Instructions envoyées si le compte existe');
                } else {
                  await (
                    mode === 'verify-email'
                      ? authApi.verifyEmail
                      : authApi.verifyPhone
                  )(String(form.get('code')));
                  notify('Vérification réussie');
                  navigate('/auth/login');
                }
              } catch (error) {
                notify(
                  error instanceof NovaApiError
                    ? mode === 'login' && error.code === 'INVALID_CREDENTIALS'
                      ? 'E-mail, téléphone ou mot de passe incorrect.'
                      : error.message
                    : 'Impossible de contacter le serveur',
                );
              }
            }}
          >
            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-4 max-[500px]:grid-cols-1">
                  <Field label="Prénom" name="firstName" required />
                  <Field label="Nom" name="lastName" required />
                </div>
                <div className="my-4 flex border-b border-[var(--color-parchment-200)]">
                  <button
                    type="button"
                    className={`border-0 border-b-2 bg-transparent px-0 py-3 mr-6 text-[12px] font-bold ${contact === 'email' ? 'border-[var(--color-smart-blue-950)] text-[var(--color-smart-blue-950)]' : 'border-transparent text-[var(--color-ink-subtle)]'}`}
                    onClick={() => setContact('email')}
                  >
                    E-mail
                  </button>
                  <button
                    type="button"
                    className={`border-0 border-b-2 bg-transparent px-0 py-3 text-[12px] font-bold ${contact === 'phone' ? 'border-[var(--color-smart-blue-950)] text-[var(--color-smart-blue-950)]' : 'border-transparent text-[var(--color-ink-subtle)]'}`}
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
                required
              />
            )}
            {mode === 'forgot' && (
              <Field label="E-mail ou téléphone" name="identifier" required />
            )}
            {mode.startsWith('verify') && (
              <Field
                label="Code de vérification"
                name="code"
                inputMode="numeric"
                minLength={4}
                maxLength={10}
                required
              />
            )}
            {(mode === 'login' || mode === 'register') && (
              <Field
                label="Mot de passe"
                name="password"
                type="password"
                minLength={8}
                required
              />
            )}
            {mode === 'login' && (
              <Link className="my-3 block text-right text-[11px] font-bold text-[var(--color-smart-blue-800)]" to="/auth/forgot">
                Mot de passe oublié ?
              </Link>
            )}
            <Button className="w-full" type="submit">
              {mode === 'login'
                ? 'Se connecter'
                : mode === 'register'
                  ? 'Créer mon compte'
                  : mode === 'forgot'
                    ? 'Envoyer les instructions'
                    : 'Vérifier le code'}
              <ArrowRight size={17} />
            </Button>
          </form>
          <div className="mt-7 text-center text-[12px] text-[var(--color-ink-muted)]">
            {mode === 'login' ? (
              <>
                Pas encore de compte ?{' '}
                <Link to="/auth/register">{t('Créer un compte')}</Link>
              </>
            ) : (
              <>
                Vous avez déjà un compte ?{' '}
                <Link to="/auth/login">{t('Se connecter')}</Link>
              </>
            )}
          </div>
          {(mode === 'login' || mode === 'register') && (
            <p className="mt-4 text-center text-[12px] text-[var(--color-ink-muted)]">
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
  );
};
