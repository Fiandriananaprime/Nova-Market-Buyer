import { useEffect, useState } from 'react';
import { Button, Select, useShop } from '../../components/ui';
import { buyerApi } from '../../lib/api';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../context/LangContext';
import { peekResponseCache } from '../../lib/api/client';
export const PreferencesPage = () => {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { notify } = useShop();
  const [lang, setLang] = useState<'fr' | 'mg' | 'en'>(language);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [recommend, setRecommend] = useState(true);
  const [recent, setRecent] = useState(true);
  const [loading, setLoading] = useState(() => !peekResponseCache('/buyer/preferences'));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    buyerApi
      .preferences()
      .then((preferences) => {
        if (!active) return;
        const preferredLanguage = preferences.lang || language || 'fr';
        setLang(preferredLanguage as 'fr' | 'mg' | 'en');
        setLanguage(preferredLanguage as 'fr' | 'mg' | 'en');
        setTheme(preferences.theme || 'light');
        setRecommend(preferences.personalizedRecommendations ?? true);
        setRecent(preferences.showRecentlyViewed ?? true);
      })
      .catch((error: unknown) => {
        if (active) {
          notify(
            error instanceof Error
              ? error.message
              : t('Impossible de charger vos préférences'),
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify, setLanguage]);
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await buyerApi.updatePreferences({
        lang,
        theme,
        personalizedRecommendations: recommend,
        showRecentlyViewed: recent,
      });
      notify(t('Préférences sauvegardées'));
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
        : t('Impossible de sauvegarder vos préférences'),
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="border border-[var(--color-parchment-200)] bg-white p-7 max-[800px]:p-5">
      <h2>{t('account:preferences.title')}</h2>
      <p>{t('Faites de NovaMarket un espace qui vous ressemble.')}</p>
      {loading ? (
        <p role="status">Chargement de vos préférences...</p>
      ) : (
      <form onSubmit={save}>
        <div className="grid grid-cols-2 gap-4 max-[800px]:grid-cols-1">
          <Select
            label={t('common:language.label')}
            value={lang}
            onChange={(e) => {
              const nextLanguage = e.target.value as 'fr' | 'mg' | 'en';
              setLang(nextLanguage);
              setLanguage(nextLanguage);
            }}
          >
            <option value="fr">{t('common:language.fr')}</option>
            <option value="mg">{t('common:language.mg')}</option>
            <option value="en">{t('common:language.en')}</option>
          </Select>
          <Select
            label={t('Thème')}
            value={theme}
            onChange={(e) => setTheme(e.target.value as 'light' | 'dark' | 'system')}
          >
            <option value="light">{t('Clair')}</option>
            <option value="dark">{t('Sombre')}</option>
            <option value="system">{t('Système')}</option>
          </Select>
        </div>
        <label className="flex items-center justify-between gap-4 border-t border-[var(--color-parchment-100)] py-4">
          <span>
            <strong>{t('Recommandations personnalisées')}</strong>
            <small className="block text-[11px] text-[var(--color-ink-subtle)]">{t('Des découvertes adaptées à vos envies')}</small>
          </span>
          <input
            type="checkbox"
            checked={recommend}
            onChange={(e) => setRecommend(e.target.checked)}
          />
        </label>
        <label className="flex items-center justify-between gap-4 border-t border-[var(--color-parchment-100)] py-4">
          <span>
            <strong>{t('Produits récemment consultés')}</strong>
            <small className="block text-[11px] text-[var(--color-ink-subtle)]">{t('Retrouvez facilement vos dernières découvertes')}</small>
          </span>
          <input
            type="checkbox"
            checked={recent}
            onChange={(e) => setRecent(e.target.checked)}
          />
        </label>
        <Button type="submit" disabled={saving}>
          {saving ? t('Enregistrement...') : t('Enregistrer mes préférences')}
        </Button>
      </form>
      )}
    </div>
  );
};
