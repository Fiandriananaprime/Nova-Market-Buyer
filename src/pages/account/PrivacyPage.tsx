import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button, Select, useShop } from '../../components/ui';
import { accountApi } from '../../lib/api';
import type { ConsentSettings, PrivacySettings } from '../../lib/types';
import { useTranslation } from 'react-i18next';
import { peekResponseCache } from '../../lib/api/client';
export const PrivacyPage = () => {
  const { t } = useTranslation();
  const { notify } = useShop();
  const [privacy, setPrivacy] = useState<PrivacySettings>(peekResponseCache('/account/privacy') || {
    profileVisibility: 'private',
    dataSharing: false,
  });
  const [consents, setConsents] = useState<ConsentSettings>({
    ...(peekResponseCache<Partial<ConsentSettings>>('/account/consents') || {}),
    marketings: false,
    analytics: false,
    personnalization: false,
  });
  const [loading, setLoading] = useState(() => !peekResponseCache('/account/privacy') || !peekResponseCache('/account/consents'));
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [savingConsents, setSavingConsents] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([accountApi.privacy(), accountApi.consents()])
      .then(([savedPrivacy, savedConsents]) => {
        if (!active) return;
        if (savedPrivacy) setPrivacy(savedPrivacy);
        if (savedConsents) {
          setConsents((current) => ({ ...current, ...savedConsents }));
        }
      })
      .catch((error: unknown) => {
        if (active) {
          notify(
            error instanceof Error
              ? error.message
              : 'Impossible de charger vos paramètres de confidentialité',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);
  const savePrivacy = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingPrivacy(true);
    try {
      const updated = await accountApi.updatePrivacy(privacy);
      setPrivacy(updated);
      notify('Paramètres de confidentialité enregistrés');
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : 'Impossible de sauvegarder les paramètres',
      );
    } finally {
      setSavingPrivacy(false);
    }
  };
  const saveConsents = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingConsents(true);
    try {
      const updated = await accountApi.updateConsents(consents);
      setConsents(updated);
      notify('Vos consentements ont été mis à jour');
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : 'Impossible de sauvegarder vos consentements',
      );
    } finally {
      setSavingConsents(false);
    }
  };
  return (
    <div>
      <div className="mb-6 border-b border-[var(--color-parchment-200)] pb-5">
        <h2>{t('Confidentialité & données')}</h2>
        <p>{t('Vos données, vos choix.')}</p>
      </div>
      {loading ? (
        <p role="status">Chargement de vos paramètres...</p>
      ) : (
        <>
          <form onSubmit={savePrivacy}>
            <Select
              label="Visibilité du profil"
              value={privacy.profileVisibility}
              onChange={(event) =>
                setPrivacy((old) => ({
                  ...old,
                  profileVisibility: event.target.value,
                }))
              }
            >
              <option value="private">Privé</option>
              <option value="public">Public</option>
            </Select>
            <label className="flex items-center justify-between gap-4 border-t border-[var(--color-parchment-100)] py-4">
              <span>
                <strong>{t('Partage de données')}</strong>
                <small className="block text-[11px] text-[var(--color-ink-subtle)]">
                  Autoriser le partage de données avec nos partenaires
                </small>
              </span>
              <input
                type="checkbox"
                checked={privacy.dataSharing}
                onChange={(event) =>
                  setPrivacy((old) => ({
                    ...old,
                    dataSharing: event.target.checked,
                  }))
                }
              />
            </label>
            <Button type="submit" disabled={savingPrivacy}>
              {savingPrivacy ? 'Enregistrement...' : 'Enregistrer la confidentialité'}
            </Button>
          </form>
          <form className="mt-6" onSubmit={saveConsents}>
            {[
              ['marketings', 'Communications marketing', 'Recevoir des nouvelles et offres'],
              ['analytics', "Analyse d'utilisation", 'Aider à améliorer NovaMarket'],
              ['personnalization', 'Personnalisation', 'Adapter les suggestions à vos intérêts'],
            ].map(([key, title, sub]) => (
              <label className="flex items-center justify-between gap-4 border-t border-[var(--color-parchment-100)] py-4" key={key}>
                <span>
                  <strong>{title}</strong>
                  <small className="block text-[11px] text-[var(--color-ink-subtle)]">{sub}</small>
                </span>
                <input
                  type="checkbox"
                  checked={consents[key as keyof ConsentSettings]}
                  onChange={(event) =>
                    setConsents((old) => ({
                      ...old,
                      [key]: event.target.checked,
                    }))
                  }
                />
              </label>
            ))}
            <Button type="submit" disabled={savingConsents}>
              {savingConsents ? 'Enregistrement...' : 'Enregistrer mes consentements'}
            </Button>
          </form>
        </>
      )}
      <div className="mt-7 border-t border-[var(--color-parchment-200)] pt-6">
        <h3>{t('Exporter mes données personnelles')}</h3>
        <div
          role="status"
          className="mt-3 flex items-center gap-3 rounded-xl border border-dashed border-[var(--color-parchment-200)] bg-[var(--color-parchment-50)] p-4 text-[var(--color-ink-subtle)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-parchment-100)]">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>
            <strong className="block text-sm">{t('common:comingSoon')}</strong>
            <small className="block text-xs opacity-80">{t('common:comingSoonDescription')}</small>
          </span>
        </div>
      </div>
    </div>
  );
};
