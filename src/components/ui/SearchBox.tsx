import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const SearchBox = ({ hero = false }: { hero?: boolean }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [demoText, setDemoText] = useState('');
  const [userInteracted, setUserInteracted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (!hero) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, [hero]);

  useEffect(() => {
    if (!hero || userInteracted || reducedMotion) return;
    const searches = {
      fr: ['chaussures tendance', 'lunettes de soleil', 'ordinateur gaming', 'casque sans fil', 'machine à café'],
      en: ['trendy shoes', 'sunglasses', 'gaming computer', 'wireless headphones', 'coffee machine'],
      mg: ['kiraro lamaody', 'solomaso masoandro', 'solosaina filalaovana', 'écouteur tsy misy tariby', 'milina kafe'],
    }[i18n.language as 'fr' | 'en' | 'mg'] ?? ['chaussures tendance', 'lunettes de soleil', 'ordinateur gaming', 'casque sans fil', 'machine à café'];
    setDemoText('');
    let timeout = 0;
    let searchIndex = 0;
    let characterIndex = 0;
    let deleting = false;
    const tick = () => {
      const search = searches[searchIndex];
      characterIndex += deleting ? -1 : 1;
      setDemoText(search.slice(0, characterIndex));
      if (!deleting && characterIndex === search.length) {
        deleting = true;
        timeout = window.setTimeout(tick, 1500);
        return;
      }
      if (deleting && characterIndex === 0) {
        deleting = false;
        searchIndex = (searchIndex + 1) % searches.length;
        timeout = window.setTimeout(tick, 520);
        return;
      }
      timeout = window.setTimeout(
        tick,
        deleting ? 42 + Math.random() * 38 : 76 + Math.random() * 72,
      );
    };
    timeout = window.setTimeout(tick, 1050);
    return () => window.clearTimeout(timeout);
  }, [hero, reducedMotion, userInteracted, i18n.language]);

  const stopDemo = () => {
    if (!hero || userInteracted) return;
    setUserInteracted(true);
    setDemoText('');
  };

  return (
    <form
      className={`flex items-center gap-3 rounded-[18px] border border-[rgba(19,31,52,0.08)] bg-white/85 p-[6px] pl-[17px] shadow-[0_18px_34px_rgba(15,23,42,0.08)] backdrop-blur-sm transition-[border-color,box-shadow,background-color] duration-300 hover:border-[rgba(19,31,52,0.16)] hover:shadow-[0_20px_36px_rgba(15,23,42,0.1)] focus-within:border-[rgba(78,136,255,0.4)] focus-within:bg-white focus-within:shadow-[0_20px_38px_rgba(78,136,255,0.16)] [&_input]:min-w-0 [&_input]:border-0 [&_input]:bg-transparent [&_input]:text-[12px] [&_input]:text-[var(--color-smart-blue-950)] [&_input]:outline-none ${hero ? 'max-w-[530px] max-[800px]:w-full' : ''}`}
      onSubmit={(e) => {
        e.preventDefault();
        navigate(`/explore?search=${encodeURIComponent(value)}`);
      }}
    >
      <Search
        size={18}
        aria-hidden="true"
        className={`shrink-0 text-[var(--color-ink-muted)] ${hero ? 'nova-search__icon' : ''}`}
      />
      <div className="relative min-w-0 flex-1">
        <input
          aria-label={t('common:search.productLabel')}
          placeholder={
            hero && !userInteracted && !reducedMotion
              ? ''
              : t('common:search.placeholder')
          }
          value={value}
          onFocus={stopDemo}
          onChange={(e) => {
            stopDemo();
            setValue(e.target.value);
          }}
          className="w-full"
        />
        {hero && demoText && !userInteracted && !reducedMotion && !value && (
          <span className="nova-search__demo" aria-hidden="true">
            {demoText}
          </span>
        )}
      </div>
      {value && (
        <button
          type="button"
          className="grid place-items-center rounded-full border-0 bg-transparent p-1 text-[var(--color-ink-muted)] hover:bg-[rgba(11,23,51,0.04)]"
          aria-label={t('common:actions.clearSearch')}
          onClick={() => setValue('')}
        >
          <X size={16} />
        </button>
      )}
      <button
        type="submit"
        className="flex items-center gap-[7px] rounded-[12px] border-0 bg-[linear-gradient(135deg,var(--color-smart-blue-600),var(--color-smart-blue-950))] px-3.5 py-3 text-[11px] font-bold text-white shadow-[0_14px_22px_rgba(11,23,51,0.18)]"
      >
        {t('common:actions.search')} <ArrowRight size={16} />
      </button>
    </form>
  );
};
