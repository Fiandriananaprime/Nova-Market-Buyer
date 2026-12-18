import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ProductSummary } from '../../lib/types';
import { imageUrl, money } from '../../lib/format';
import { StorageImage } from './StorageImage';
import { useShop } from '../ShopContext';
import { FavoriteButton } from './FavoriteButton';
import { Stars } from './Stars';

export const ProductCard = ({ product }: { product: ProductSummary }) => {
  const { add } = useShop();

  return (
    <article className="group min-w-0 overflow-hidden rounded-[22px] border border-[rgba(19,31,52,0.06)] bg-[rgba(255,255,255,0.82)] p-2.5 shadow-[0_12px_28px_rgba(15,23,42,0.05)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(15,23,42,0.14)]">
      <div className="relative aspect-[0.94] overflow-hidden rounded-[18px] bg-[var(--color-parchment-50)]">
        <Link
          to={`/products/${product.id}`}
          aria-label={`Voir ${product.name}`}
          className="block h-full"
        >
          <StorageImage
            className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
            src={imageUrl(product.images)}
            alt={product.name}
            loading="lazy"
          />
        </Link>
        {product.tags[0] && (
          <span className="absolute top-3 left-3 rounded-full bg-[rgba(255,255,255,0.86)] px-2.5 py-1.5 text-[9px] font-extrabold tracking-[0.06em] text-[var(--color-smart-blue-950)] shadow-sm backdrop-blur-sm">
            {product.tags[0]}
          </span>
        )}
        <div className="absolute right-3 top-3">
          <FavoriteButton id={product.id} />
        </div>
      </div>
      <div className="px-1 pt-4 pb-1">
        <div className="mb-1.5 text-[10px] font-extrabold tracking-[0.08em] text-[var(--color-black-800)] uppercase">
          {product.brand}
        </div>
        <Link
          className="block min-h-[52px] font-['Playfair_Display'] text-[18px] font-medium leading-[1.34] text-[var(--color-smart-blue-950)] transition-colors duration-200 hover:text-[var(--color-black-700)]"
          to={`/products/${product.id}`}
        >
          {product.name}
        </Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Stars rating={product.rating} count={product.reviewsCount} />
          {product.stock ? (
            <span className="rounded-full bg-[rgba(12,122,96,0.08)] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-black-800)]">
              En stock
            </span>
          ) : (
            <span className="rounded-full bg-[rgba(144,102,59,0.08)] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-parchment-700)]">
              Rupture
            </span>
          )}
        </div>
        <div className="mt-4 flex items-end justify-between gap-2.5">
          <div>
            <strong className="block font-['Manrope'] text-[18px] font-extrabold leading-none text-[var(--color-smart-blue-950)]">
              {money(product.price)}
            </strong>
            <span className="mt-1 block text-[11px] text-[var(--color-ink-faint)]">
              {product.storeName}
            </span>
          </div>
          <button
            type="button"
            className="grid size-[40px] flex-none place-items-center rounded-full border-0 bg-[linear-gradient(135deg,var(--color-smart-blue-700),var(--color-smart-blue-950))] p-0 text-white shadow-[0_14px_24px_rgba(11,23,51,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_26px_rgba(11,23,51,0.24)]"
            aria-label={`Ajouter ${product.name} au panier`}
            onClick={() => void add(product.id)}
            disabled={!product.stock}
          >
            <Plus size={20} />
          </button>
        </div>
      </div>
    </article>
  );
};
