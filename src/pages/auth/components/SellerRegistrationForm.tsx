import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Info } from 'lucide-react';
import { Button, Field, useShop } from '../../../components/ui';
import { authApi, NovaApiError } from '../../../lib/api';

type FormStatus = {
  tone: 'error' | 'info' | 'success';
  message: string;
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof NovaApiError && error.status === 409) {
    return 'Un compte existe déjà avec ces coordonnées. Connectez-vous ou utilisez la récupération de mot de passe.';
  }
  if (error instanceof NovaApiError) return error.message;
  return 'Impossible de contacter le serveur. Réessayez plus tard.';
};

export const SellerRegistrationForm = () => {
  const { notify } = useShop();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<FormStatus | null>(null);
  const [passwordMismatch, setPasswordMismatch] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const form = new FormData(event.currentTarget);
    const password = String(form.get('password'));
    const passwordConfirmation = String(form.get('passwordConfirmation'));

    if (password !== passwordConfirmation) {
      setPasswordMismatch(true);
      setStatus({
        tone: 'error',
        message: 'Les mots de passe ne correspondent pas.',
      });
      document.getElementById('seller-password-confirmation')?.focus();
      return;
    }

    setPasswordMismatch(false);
    setStatus(null);
    setIsSubmitting(true);

    try {
      const user = await authApi.register({
        firstName: String(form.get('firstName')),
        lastName: String(form.get('lastName')),
        email: String(form.get('email')),
        password,
      });

      if (user.role === 'seller') {
        const message =
          'Le service a créé un compte avec le rôle vendeur. La création et la configuration d’une boutique ne sont toutefois pas disponibles dans l’application actuelle.';
        setStatus({ tone: 'success', message });
        notify('Compte créé. Consultez le message affiché sur cette page.');
      } else {
        const role = user.role === 'admin' ? 'administrateur' : 'acheteur';
        const message = `Votre compte a été créé avec le rôle ${role}. Le service d’inscription actuel ne permet pas de déposer une demande vendeur ; vous n’êtes donc pas inscrit comme vendeur.`;
        setStatus({ tone: 'info', message });
        notify('Compte créé, mais aucune demande vendeur n’a été déposée.');
      }
    } catch (error) {
      const message = getErrorMessage(error);
      setStatus({ tone: 'error', message });
      notify(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="seller-registration-title"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[0_20px_55px_var(--color-shadow-faint)] sm:p-9 lg:p-12"
      id="seller-registration"
    >
      <div className="mx-auto max-w-[680px]">
        <span className="mb-4 inline-flex items-center rounded-full bg-[var(--color-tropical-teal-50)] px-3 py-1.5 text-[10px] font-extrabold tracking-[0.14em] text-[var(--color-black-800)] uppercase">
          Créer un compte
        </span>
        <h2
          className="font-['Playfair_Display'] text-[clamp(27px,3vw,38px)] leading-tight font-normal text-[var(--color-black-900)]"
          id="seller-registration-title"
        >
          Rejoignez Nova Market en tant que vendeur
        </h2>
        <p className="mt-3 text-sm leading-6 text-[var(--color-ink-muted)]">
          Créez votre compte et préparez votre boutique à accueillir vos
          premiers clients.
        </p>

        <div
          className="mt-6 flex gap-3 rounded-xl border border-[var(--color-parchment-200)] bg-[var(--color-parchment-50)] p-4 text-[12px] leading-5 text-[var(--color-parchment-900)]"
          role="note"
        >
          <Info
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[var(--color-black-800)]"
            size={17}
          />
          <p className="m-0">
            L’API actuelle accepte uniquement prénom, nom, e-mail et mot de
            passe pour créer un compte général. Elle ne reçoit pas de rôle
            vendeur, de nom de boutique ou de candidature. Le formulaire
            ci-dessous ne peut donc pas vous inscrire comme vendeur.
          </p>
        </div>

        <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              autoComplete="given-name"
              label="Prénom"
              name="firstName"
              required
            />
            <Field
              autoComplete="family-name"
              label="Nom"
              name="lastName"
              required
            />
          </div>
          <Field
            autoComplete="email"
            label="Adresse e-mail"
            name="email"
            placeholder="vous@exemple.mg"
            required
            type="email"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              autoComplete="new-password"
              label="Mot de passe"
              minLength={8}
              name="password"
              required
              type="password"
            />
            <Field
              aria-describedby={
                passwordMismatch ? 'seller-password-error' : undefined
              }
              aria-invalid={passwordMismatch}
              autoComplete="new-password"
              id="seller-password-confirmation"
              label="Confirmer le mot de passe"
              minLength={8}
              name="passwordConfirmation"
              required
              type="password"
              onChange={() => {
                if (passwordMismatch) {
                  setPasswordMismatch(false);
                  setStatus(null);
                }
              }}
            />
          </div>

          {status && (
            <div
              aria-live="polite"
              className={`flex gap-3 rounded-xl border p-4 text-[12px] leading-5 ${
                status.tone === 'error'
                  ? 'border-red-200 bg-red-50 text-red-800'
                  : status.tone === 'success'
                    ? 'border-[var(--color-tropical-teal-300)] bg-[var(--color-tropical-teal-50)] text-[var(--color-black-900)]'
                    : 'border-[var(--color-parchment-200)] bg-[var(--color-parchment-50)] text-[var(--color-parchment-900)]'
              }`}
              id={passwordMismatch ? 'seller-password-error' : undefined}
              role={status.tone === 'error' ? 'alert' : 'status'}
            >
              {status.tone === 'error' ? (
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 shrink-0"
                  size={17}
                />
              ) : (
                <Info
                  aria-hidden="true"
                  className="mt-0.5 shrink-0"
                  size={17}
                />
              )}
              <div>
                <p className="m-0">{status.message}</p>
                {status.tone !== 'error' && (
                  <Link
                    className="mt-2 inline-flex items-center gap-1 font-bold underline underline-offset-2"
                    to="/auth/verify-email"
                  >
                    Continuer vers la vérification de l’e-mail
                    <ArrowRight aria-hidden="true" size={14} />
                  </Link>
                )}
              </div>
            </div>
          )}

          <Button
            className="w-full justify-center rounded-lg"
            disabled={isSubmitting}
            type="submit"
            variant="teal"
          >
            {isSubmitting ? 'Création du compte…' : 'Créer mon compte'}
            {!isSubmitting && <ArrowRight aria-hidden="true" size={16} />}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-[var(--color-ink-muted)]">
          Vous avez déjà un compte ?{' '}
          <Link
            className="font-bold text-[var(--color-black-800)] underline underline-offset-2"
            to="/auth/login"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </section>
  );
};
