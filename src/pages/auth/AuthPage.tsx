import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import loginImage from '../../imports/login.jpg';
import { Button, Field, useShop } from '../../components/ui';
import { AUTH_STATE_CHANGED_EVENT, authApi, NovaApiError } from '../../lib/api';
import { WICKER_BASKET_WARMUP_EVENT } from '../../lib/wickerBasketModel';
import { useTranslation } from 'react-i18next';
export const AuthPage = ({
  mode,
}: {
  mode: 'login' | 'register' | 'forgot' | 'verify-email' | 'verify-phone';
}) => {
  const { t } = useTranslation();
  const { notify } = useShop();
  const navigate = useNavigate();
  const [contact, setContact] = useState('email');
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
