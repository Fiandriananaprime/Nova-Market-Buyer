import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import {
  Button,
  SectionTitle,
  useShop,
  ProductGrid,
  StoreCard,
  SearchBox,
  WickerBasketViewer,
} from '../../components/ui';
import { FeaturedSellerDiamondGrid } from '../../components/ui/FeaturedSellerDiamondGrid';
import { useTranslation } from 'react-i18next';
import { isWickerBasketModelLoaded } from '../../lib/wickerBasketModel';

let hasPlayedHeroIntro = false;

export const HomePage = () => {
  const { t } = useTranslation('home');
  const { notify, categories, products, stores } = useShop();
  const heroRef = useRef<HTMLElement>(null);
  const [heroModelReady, setHeroModelReady] = useState(isWickerBasketModelLoaded);
  const [animateHeroIntro, setAnimateHeroIntro] = useState(
    () => !hasPlayedHeroIntro,
  );
  const markHeroModelReady = useCallback(() => {
    setHeroModelReady(true);
    if (!hasPlayedHeroIntro) {
      hasPlayedHeroIntro = true;
      setAnimateHeroIntro(true);
    } else {
      setAnimateHeroIntro(false);
    }
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let frame = 0;
    const updateParallax = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const distance = Math.max(0, -hero.getBoundingClientRect().top);
        const shift = Math.min(distance / 520, 1) * 10;
        hero.style.setProperty('--hero-image-shift', `${shift}px`);
        hero.style.setProperty('--hero-ambient-shift', `${shift * -0.7}px`);
      });
    };

    updateParallax();
    window.addEventListener('scroll', updateParallax, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateParallax);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <section
        ref={heroRef}
        className={`nova-hero relative isolate overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(78,136,255,0.12),transparent_26%),linear-gradient(180deg,#f8f3ee_0%,#f6f8fb_100%)]${heroModelReady && animateHeroIntro ? ' nova-hero--model-ready' : ''}`}
      >
        <div className="nova-hero__ambient" aria-hidden="true" />
        <div className="mx-auto grid min-h-[640px] w-[calc(100%-64px)] max-w-[1360px] grid-cols-[52%_48%] py-[26px] max-[800px]:grid-cols-1 max-[800px]:w-[calc(100%-40px)] ">
          <div className="relative z-[1] flex flex-col justify-center py-14 pr-[5%] max-[800px]:py-10 max-[800px]:pr-0">
            <span className="nova-hero__reveal nova-hero__eyebrow mb-[28px] flex items-center gap-[12px] text-[10px] font-extrabold tracking-[0.2em] text-[var(--color-black-800)] uppercase">
              <span className="h-px w-7 bg-[var(--color-black-700)]" />
              {t('hero.tagline')}
            </span>
            <h1 className="nova-hero__reveal nova-hero__headline mb-[24px] font-['Playfair_Display'] text-[clamp(50px,5vw,82px)] font-normal leading-[0.98] tracking-[-0.06em] text-[var(--color-smart-blue-950)] max-[800px]:text-[43px]">
              {t('hero.titleFirst')}
              <br />
              {t('hero.titleSecond')}
              <br />
              <span className="font-normal text-[var(--color-black-800)]">{t('hero.titleEnd')}</span>
            </h1>
            <p className="nova-hero__reveal nova-hero__support mb-[28px] max-w-[500px] text-[15px] leading-[1.8] text-[var(--color-ink-body)] max-[800px]:mb-[20px] max-[800px]:text-[13px]">
              {t('hero.description')}
            </p>
            <div className="nova-hero__reveal nova-hero__search max-w-[560px]">
              <SearchBox hero />
            </div>
            <div className="nova-hero__reveal nova-hero__actions mt-6 flex flex-wrap items-center gap-4 max-[800px]:mt-[18px]">
              <Link className="inline-flex items-center justify-center gap-[11px] rounded-[14px] bg-[linear-gradient(135deg,var(--color-smart-blue-700),var(--color-smart-blue-950))] px-[20px] py-[14px] text-[12px] font-bold text-white shadow-[0_18px_28px_rgba(11,23,51,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_22px_32px_rgba(11,23,51,0.28)] max-[800px]:px-[14px] max-[800px]:py-[11px]" to="/explore">
              {t('hero.shopCollection')} <ArrowRight size={18} />
              </Link>
              <Link className="inline-flex items-center gap-2 rounded-full border border-[rgba(19,31,52,0.08)] bg-white/70 px-4 py-2.5 text-[12px] font-bold text-[var(--color-smart-blue-950)] shadow-[0_8px_20px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5" to="/stores">
              {t('hero.meetStores')}
              </Link>
            </div>
            <div className="nova-hero__reveal nova-hero__trust mt-[42px] flex flex-wrap gap-6 text-[11px] text-[var(--color-ink-muted)] max-[800px]:mt-[26px] max-[800px]:gap-[16px] max-[800px]:text-[10px]">
              <span className="flex items-center gap-[9px] rounded-full border border-[rgba(19,31,52,0.06)] bg-white/60 px-3 py-2 shadow-[0_8px_18px_rgba(15,23,42,0.03)]">
                <ShieldCheck size={18} className="text-[var(--color-black-800)]" /> {t('hero.verifiedStores')}
              </span>
              <span className="flex items-center gap-[9px] rounded-full border border-[rgba(19,31,52,0.06)] bg-white/60 px-3 py-2 shadow-[0_8px_18px_rgba(15,23,42,0.03)]">
                <Truck size={18} className="text-[var(--color-black-800)]" /> {t('hero.islandDelivery')}
              </span>
            </div>
          </div>

          <div className="nova-hero__visual relative min-h-[620px] max-[800px]:min-h-[360px]">
            <div className="absolute inset-0 rounded-[32px] " />
            <WickerBasketViewer
              onReady={markHeroModelReady}
              animateIntro={animateHeroIntro}
            />
            <div className="absolute right-5 top-[62%] w-[245px] rounded-[22px] bg-[rgba(255,255,255,0.88)] p-[22px] shadow-[0_30px_52px_rgba(15,23,42,0.16)] backdrop-blur-md max-[800px]:right-[12px] max-[800px]:top-[56%] max-[800px]:w-[200px]">
              <span className="block text-[10px] font-extrabold tracking-[0.14em] text-[var(--color-black-800)] uppercase">À découvrir</span>
              <strong className="mt-[10px] mb-[18px] block font-['Playfair_Display'] text-[24px] font-normal leading-[1.2] text-[var(--color-smart-blue-950)]">
                {t('hero.treasures')}
                <br />
                {t('hero.local')}
              </strong>
              <Link className="flex items-center gap-[7px] border-b border-current pb-[3px] text-[11px] font-bold text-[var(--color-smart-blue-950)]" to="/explore">
                Voir la sélection <ArrowRight size={15} />
              </Link>
            </div>
            <div className="absolute bottom-5 left-5 flex gap-3">
              {['Mode', 'Maison', 'Beauté'].map((label) => (
                <span key={label} className="rounded-full border border-white/60 bg-[rgba(11,23,51,0.22)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-sm">
                  {t(`legacy:${label}`)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className="border-b border-[var(--color-parchment-100)]">
        <div className="mx-auto flex min-h-[76px] w-[calc(100%-64px)] max-w-[1360px] items-center justify-between gap-5 text-[11px] font-bold text-[var(--color-ink-secondary)] max-[800px]:min-h-[63px] max-[800px]:justify-center max-[800px]:gap-2.5 max-[800px]:text-[9px]">
          <span className="flex items-center gap-[9px] [&>svg]:text-[var(--color-black-800)]">
            <Sparkles size={19} /> {t('proof.curated')}
          </span>
          <span className="flex items-center gap-[9px] [&>svg]:text-[var(--color-black-800)]">
            <ShieldCheck size={19} /> {t('proof.trustedShopping')}
          </span>
          <span className="flex items-center gap-[9px] [&>svg]:text-[var(--color-black-800)] max-[800px]:hidden">
            <Truck size={19} /> {t('proof.nationwide')}
          </span>
          <span className="flex items-center gap-[9px] [&>svg]:text-[var(--color-black-800)] max-[800px]:hidden">
            <Heart size={19} /> {t('proof.favorites')}
          </span>
        </div>
      </div>
      <section className="mx-auto w-[calc(100%-64px)] max-w-[1360px] max-[1100px]:w-[calc(100%-48px)] max-[800px]:w-[calc(100%-40px)] max-[800px]:max-w-[720px] max-[600px]:w-[calc(100%-32px)] mt-[94px] mb-[95px]">
        <SectionTitle
          eyebrow={t('categories.eyebrow')}
          title={t('categories.title')}
          to="/categories"
        />
        <div className="grid grid-cols-6 gap-3.5 max-[1100px]:grid-cols-3 max-[800px]:grid-cols-2">
          {categories.map((category, i) => (
            <Link
              className="group relative min-h-[250px] overflow-hidden bg-[var(--color-parchment-100)]"
              to={`/explore?category=${category.id}`}
              key={category.id}
            >
              <img className="absolute h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]" src={category.image || undefined} alt="" loading="lazy" />
              <div className="absolute inset-0 flex flex-col justify-end bg-[linear-gradient(0deg,var(--color-smart-blue-950),transparent_67%)] p-[18px] text-white">
                <span className="mb-1.5 text-[9px] font-bold tracking-[0.13em]">{String(i + 1).padStart(2, '0')} / COLLECTION</span>
                <strong className="max-w-[150px] font-['Playfair_Display'] text-[20px] font-medium leading-[1.2]">{category.name}</strong>
                <span className="absolute right-[15px] bottom-[18px] grid size-7 place-items-center rounded-full border border-[var(--color-map-road-strong)]">
                  <ArrowRight size={19} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto w-[calc(100%-64px)] max-w-[1360px] max-[1100px]:w-[calc(100%-48px)] max-[800px]:w-[calc(100%-40px)] max-[800px]:max-w-[720px] max-[600px]:w-[calc(100%-32px)] mt-[94px] mb-[95px]">
        <SectionTitle
          eyebrow={t('featured.eyebrow')}
          title={t('featured.title')}
          to="/explore"
        />
        <ProductGrid items={products.slice(0, 4)} />
      </section>
      <section className="mx-auto grid min-h-[470px] w-[calc(100%-64px)] max-w-[1360px] grid-cols-[60%_40%] bg-[var(--color-parchment-50)] max-[800px]:flex max-[800px]:w-[calc(100%-40px)] max-[800px]:flex-col">
        <FeaturedSellerDiamondGrid stores={stores.slice(0, 14)} />
        <div className="flex flex-col items-start px-[11%] py-[65px] max-[800px]:px-[25px] max-[800px]:py-10">
          <span className="mb-3 font-['Manrope'] text-[10px] font-extrabold tracking-[0.19em] text-[var(--color-black-800)] uppercase">{t('origin.eyebrow')}</span>
          <h2 className="my-3 mb-[22px] font-['Playfair_Display'] text-[clamp(39px,4vw,64px)] font-normal leading-[1.16] tracking-[-0.045em]">
            {t('origin.titleStart')}
            <br />
            <em className="font-normal text-[var(--color-black-800)]">{t('origin.titleEnd')}</em>
          </h2>
          <p className="mb-[27px] max-w-[380px] text-[13px] leading-[1.85] text-[var(--color-ink-tertiary)]">
            {t('origin.description')}
          </p>
          <Link className="inline-flex items-center justify-center gap-[11px] rounded-[4px] bg-[var(--color-smart-blue-950)] px-[19px] py-[13px] text-[12px] font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-smart-blue-800)]" to="/explore?category=artisanat">
            {t('origin.discoverCrafts')} <ArrowRight size={17} />
          </Link>
          <span className="mt-auto pt-[30px] text-[9px] font-extrabold tracking-[0.15em] text-[var(--color-parchment-600)] max-[800px]:pt-5">N° 01 — FAIT AVEC INTENTION</span>
        </div>
      </section>
      <section className="mx-auto w-[calc(100%-64px)] max-w-[1360px] max-[1100px]:w-[calc(100%-48px)] max-[800px]:w-[calc(100%-40px)] max-[800px]:max-w-[720px] max-[600px]:w-[calc(100%-32px)] mt-[94px] mb-[95px]">
        <SectionTitle
          eyebrow={t('stores.eyebrow')}
          title={t('stores.title')}
          to="/stores"
          link={t('stores.all')}
        />
        <div className="grid grid-cols-3 gap-[22px] max-[800px]:grid-cols-1">
          {stores.slice(0, 3).map((store) => (
            <StoreCard store={store} key={store.id} />
          ))}
        </div>
      </section>
      <section className="bg-[var(--color-tropical-teal-50)] px-0 py-[67px] max-[800px]:py-[50px]">
        <div className="mx-auto flex w-[calc(100%-64px)] max-w-[1360px] items-center justify-between gap-[30px] max-[800px]:w-[calc(100%-40px)] max-[800px]:flex-col max-[800px]:items-stretch">
          <div>
            <span className="mb-3 font-['Manrope'] text-[10px] font-extrabold tracking-[0.19em] text-[var(--color-black-800)] uppercase">
              {t('newsletter.eyebrow')}
            </span>
            <h2 className="mb-[9px] font-['Playfair_Display'] text-[37px] font-normal max-[800px]:text-[32px]">{t('newsletter.title')}</h2>
            <p className="m-0 text-[12px] text-[var(--color-ink-muted)]">
              {t('newsletter.description')}
            </p>
          </div>
          <form
            className="flex min-w-[420px] items-center border border-[var(--color-parchment-200)] bg-white p-[5px] max-[800px]:min-w-0"
            onSubmit={(e) => {
              e.preventDefault();
              notify('Inscription à la newsletter bientôt disponible');
            }}
          >
            <input
              className="min-w-0 flex-1 border-0 px-[15px] text-[12px] outline-none"
              type="email"
              required
              placeholder={t('newsletter.emailPlaceholder')}
              aria-label={t('newsletter.emailLabel')}
            />
            <Button type="submit">
              {t('newsletter.subscribe')} <ArrowRight size={17} />
            </Button>
          </form>
        </div>
      </section>
    </>
  );
};
