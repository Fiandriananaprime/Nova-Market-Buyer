import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Store as StoreIcon } from 'lucide-react';
import {
  PageTitle,
  Empty,
  useShop,
  FavoriteButton,
  StoreCard,
  Stars,
} from '../../components/ui';
import { useTranslation } from 'react-i18next';
import { imageUrl } from '../../lib/format';
import { StorageImage } from '../../components/ui/StorageImage';
export const FavoritesPage = () => {
  const { t } = useTranslation();
  const { favorites, favoriteProducts, followed, stores } = useShop();
  const [tab, setTab] = useState('Produits');
  return (
    <div className="mx-auto w-[calc(100%-64px)] max-w-[1360px] pt-[49px] pb-[110px] max-[1100px]:w-[calc(100%-48px)] max-[800px]:w-[calc(100%-40px)] max-[800px]:max-w-[720px] max-[800px]:pt-[34px] max-[800px]:pb-[92px] max-[600px]:w-[calc(100%-32px)] max-[600px]:pt-[27px]">
      <PageTitle
        eyebrow="VOTRE SÉLECTION"
        title={t('Mes favoris')}
        description="Gardez vos belles découvertes à portée de main."
      />
      <div className="flex gap-8 border-b border-[var(--color-parchment-200)] max-[800px]:gap-6">
        <button
          className={`border-0 border-b-2 bg-transparent px-0 py-3 text-[12px] font-bold ${tab === 'Produits' ? 'border-[var(--color-smart-blue-950)] text-[var(--color-smart-blue-950)]' : 'border-transparent text-[var(--color-ink-subtle)]'}`}
          onClick={() => setTab('Produits')}
        >
          {t('Produits')} ({favorites.length})
        </button>
        <button
          className={`border-0 border-b-2 bg-transparent px-0 py-3 text-[12px] font-bold ${tab === 'Boutiques' ? 'border-[var(--color-smart-blue-950)] text-[var(--color-smart-blue-950)]' : 'border-transparent text-[var(--color-ink-subtle)]'}`}
          onClick={() => setTab('Boutiques')}
        >
          {t('Boutiques suivies')} ({followed.length})
        </button>
      </div>
      {tab === 'Produits' ? (
        favorites.length ? (
          <div className="grid grid-cols-4 gap-[22px] max-[800px]:grid-cols-2">
            {favoriteProducts.map((product) => (
              <article
                key={product.id}
                className="group min-w-0 overflow-hidden rounded-[22px] border border-[rgba(19,31,52,0.06)] bg-[rgba(255,255,255,0.82)] p-2.5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]"
              >
                <div className="relative aspect-[0.94] overflow-hidden rounded-[18px] bg-[var(--color-parchment-50)]">
                  <Link to={`/products/${product.id}`} className="block h-full">
                    <StorageImage
                      className="block h-full w-full object-cover"
                      src={imageUrl(product.image)}
                      alt={product.name}
                      loading="lazy"
                    />
                  </Link>
                  <div className="absolute right-3 top-3">
                    <FavoriteButton id={product.id} />
                  </div>
                </div>
                <div className="px-1 pt-4 pb-1">
                  <Link
                    className="block min-h-[52px] font-['Playfair_Display'] text-[18px] font-medium leading-[1.34] text-[var(--color-smart-blue-950)]"
                    to={`/products/${product.id}`}
                  >
                    {product.name}
                  </Link>
                  <div className="mt-2">
                    <Stars rating={product.rating} count={product.reviewCount} />
                  </div>
                  <Link
                    className="mt-3 block text-[11px] text-[var(--color-ink-faint)]"
                    to={`/stores/${product.storeId}`}
                  >
                    {product.storeName}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty
            icon={Heart}
            title={t('Vos favoris commencent ici')}
            text="Touchez le cœur d'un produit pour le retrouver à tout moment."
            to="/explore"
            action={t('Trouver des coups de cœur')}
          />
        )
      ) : followed.length ? (
        <div className="grid grid-cols-3 gap-[22px] max-[800px]:grid-cols-1">
          {stores
            .filter((s) => followed.includes(s.id))
            .map((s) => (
              <StoreCard key={s.id} store={s} />
            ))}
        </div>
      ) : (
        <Empty
          icon={StoreIcon}
          title={t('Aucune boutique suivie')}
          text="Suivez les boutiques que vous aimez pour les retrouver facilement."
          to="/stores"
          action={t('Découvrir les boutiques')}
        />
      )}
    </div>
  );
};
