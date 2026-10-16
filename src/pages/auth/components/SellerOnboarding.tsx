import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Package,
  Rocket,
  Store,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

type OnboardingStep = {
  title: string;
  description: string;
  actions: string[];
  icon: LucideIcon;
  availability: 'Disponible' | 'Non disponible dans l’application';
};

const steps: OnboardingStep[] = [
  {
    title: 'Créez votre compte',
    description:
      'L’inscription commence par un compte Nova Market. Le service actuel accepte vos prénom, nom, adresse e-mail et mot de passe.',
    actions: [
      'Indiquez vos prénom et nom.',
      'Utilisez une adresse e-mail valide et un mot de passe d’au moins 8 caractères.',
      'Le rôle du compte est attribué par le service d’inscription.',
    ],
    icon: UserRound,
    availability: 'Disponible',
  },
  {
    title: 'Présentez votre activité',
    description:
      'L’API d’inscription actuelle ne demande ni nom de boutique ni informations professionnelles. Vous ne pouvez pas encore transmettre ces détails dans l’application.',
    actions: [
      'Aucun formulaire vendeur ou entreprise n’est disponible.',
      'Le nom de boutique ne fait pas partie des données acceptées par l’inscription actuelle.',
    ],
    icon: BriefcaseBusiness,
    availability: 'Non disponible dans l’application',
  },
  {
    title: 'Configurez votre boutique',
    description:
      'Les boutiques présentes dans l’application sont consultables, mais aucun endpoint de création ou de modification de boutique vendeur n’est exposé.',
    actions: [
      'La description, le logo et le profil de boutique ne peuvent pas être soumis ici.',
      'Aucune configuration de boutique n’est enregistrée par ce parcours.',
    ],
    icon: Store,
    availability: 'Non disponible dans l’application',
  },
  {
    title: 'Ajoutez vos produits',
    description:
      'Le catalogue existant permet de consulter des produits. Il ne fournit pas d’action vendeur pour en créer ou les soumettre à publication.',
    actions: [
      'La création de produits et l’ajout d’images ne sont pas disponibles.',
      'Aucune règle d’approbation des produits n’est exposée par l’API actuelle.',
    ],
    icon: Package,
    availability: 'Non disponible dans l’application',
  },
  {
    title: 'Lancez votre boutique',
    description:
      'L’application ne propose pas encore de dépôt de candidature vendeur, de processus de revue ou d’activation de boutique.',
    actions: [
      'Créer un compte ne confirme pas l’inscription comme vendeur.',
      'La mise en ligne d’une boutique et la réception de commandes ne peuvent pas être activées depuis ce parcours.',
    ],
    icon: Rocket,
    availability: 'Non disponible dans l’application',
  },
];

type SellerOnboardingProps = {
  onStartRegistration: () => void;
};

export const SellerOnboarding = ({
  onStartRegistration,
}: SellerOnboardingProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const step = steps[currentStep];
  const StepIcon = step.icon;
  const isLastStep = currentStep === steps.length - 1;

  return (
    <section
      aria-labelledby="seller-onboarding-title"
      className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[0_20px_55px_var(--color-shadow-faint)]"
    >
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12 lg:p-12">
        <div className="flex flex-col">
          <span className="mb-4 inline-flex w-fit items-center rounded-full bg-[var(--color-tropical-teal-50)] px-3 py-1.5 text-[10px] font-extrabold tracking-[0.14em] text-[var(--color-black-800)] uppercase">
            Parcours vendeur
          </span>
          <h2
            className="font-['Playfair_Display'] text-[clamp(28px,3vw,40px)] leading-tight font-normal text-[var(--color-black-900)]"
            id="seller-onboarding-title"
          >
            Comment ça marche ?
          </h2>
          <p className="mt-3 max-w-[440px] text-sm leading-7 text-[var(--color-ink-muted)]">
            De votre inscription à votre première vente, découvrez les étapes
            pour rejoindre Nova Market.
          </p>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--color-black-900)]">
                Étape {currentStep + 1} sur {steps.length}
              </span>
              <span className="text-[var(--color-ink-muted)]">
                {Math.round(((currentStep + 1) / steps.length) * 100)} %
              </span>
            </div>
            <div
              aria-valuemax={steps.length}
              aria-valuemin={1}
              aria-valuenow={currentStep + 1}
              aria-label="Progression du parcours vendeur"
              className="flex gap-2"
              role="progressbar"
            >
              {steps.map((item, index) => (
                <span
                  aria-hidden="true"
                  className={`h-1.5 flex-1 rounded-full ${
                    index <= currentStep
                      ? 'bg-[var(--color-black-500)]'
                      : 'bg-[var(--color-parchment-100)]'
                  }`}
                  key={item.title}
                />
              ))}
            </div>
          </div>
        </div>

        <div
          aria-atomic="true"
          aria-live="polite"
          className="min-w-0 rounded-xl border border-[var(--color-border-soft)] bg-[var(--color-surface-muted)] p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[var(--color-tropical-teal-100)] text-[var(--color-black-800)]">
                <StepIcon aria-hidden="true" size={23} strokeWidth={1.8} />
              </span>
              <div>
                <span className="text-[10px] font-extrabold tracking-[0.15em] text-[var(--color-ink-subtle)] uppercase">
                  Étape {String(currentStep + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-1 text-lg font-bold text-[var(--color-black-900)]">
                  {step.title}
                </h3>
              </div>
            </div>
            <span
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                step.availability === 'Disponible'
                  ? 'bg-[var(--color-tropical-teal-100)] text-[var(--color-black-800)]'
                  : 'bg-[var(--color-parchment-100)] text-[var(--color-parchment-800)]'
              }`}
            >
              {step.availability}
            </span>
          </div>

          <p className="mt-5 text-[13px] leading-6 text-[var(--color-ink-muted)]">
            {step.description}
          </p>

          <ul className="mt-5 space-y-3">
            {step.actions.map((action) => (
              <li
                className="flex gap-3 text-[12px] leading-5 text-[var(--color-ink-secondary)]"
                key={action}
              >
                <Check
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[var(--color-tropical-teal-600)]"
                  size={16}
                />
                <span>{action}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5">
            <button
              aria-label="Étape précédente"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-bold text-[var(--color-black-900)] transition-colors hover:bg-[var(--color-tropical-teal-50)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-smart-blue-500)] disabled:cursor-not-allowed disabled:opacity-45"
              disabled={currentStep === 0}
              onClick={() =>
                setCurrentStep((previous) => Math.max(0, previous - 1))
              }
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={15} />
              Précédent
            </button>
            {isLastStep ? (
              <button
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--color-black-900)] px-5 text-xs font-bold text-white transition-colors hover:bg-[var(--color-black-800)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-smart-blue-500)]"
                onClick={onStartRegistration}
                type="button"
              >
                Créer mon compte vendeur
                <ArrowRight aria-hidden="true" size={16} />
              </button>
            ) : (
              <button
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--color-black-900)] px-5 text-xs font-bold text-white transition-colors hover:bg-[var(--color-black-800)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-smart-blue-500)]"
                onClick={() =>
                  setCurrentStep((previous) =>
                    Math.min(steps.length - 1, previous + 1),
                  )
                }
                type="button"
              >
                Suivant
                <ArrowRight aria-hidden="true" size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
