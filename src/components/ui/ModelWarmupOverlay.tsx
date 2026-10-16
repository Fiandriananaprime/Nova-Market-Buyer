import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  isWickerBasketModelLoaded,
  loadWickerBasketModel,
  WICKER_BASKET_WARMUP_EVENT,
} from '../../lib/wickerBasketModel';
import { NovaLoader, NOVA_LOADER_MIN_CYCLE_MS } from './NovaLoader';

export const ModelWarmupOverlay = () => {
  const { t } = useTranslation('common');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;
    let warming = false;
    let hideTimer: number | undefined;
    let finishDelay: (() => void) | undefined;
    const warmModel = () => {
      if (warming || isWickerBasketModelLoaded()) return;
      warming = true;
      setVisible(true);
      const startedAt = performance.now();

      void (async () => {
        try {
          await loadWickerBasketModel();
        } catch (error: unknown) {
          console.error('Unable to preload the hero 3D model.', error);
        }

        const remaining = Math.max(
          0,
          NOVA_LOADER_MIN_CYCLE_MS - (performance.now() - startedAt),
        );
        if (remaining > 0) {
          await new Promise<void>((resolve) => {
            finishDelay = resolve;
            hideTimer = window.setTimeout(resolve, remaining);
          });
        }

        warming = false;
        if (active) setVisible(false);
      })();
    };

    window.addEventListener(WICKER_BASKET_WARMUP_EVENT, warmModel);
    return () => {
      active = false;
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
      finishDelay?.();
      window.removeEventListener(WICKER_BASKET_WARMUP_EVENT, warmModel);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="model-warmup-overlay">
      <NovaLoader
        size={112}
        label={t('modelLoading.label')}
        className="model-warmup-overlay__loader"
      />
      <p>{t('modelLoading.message')}</p>
    </div>
  );
};
