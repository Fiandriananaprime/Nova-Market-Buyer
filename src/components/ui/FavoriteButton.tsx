import { Heart } from 'lucide-react';
import { useShop } from '../ShopContext';

export const FavoriteButton = ({ id }: { id: string }) => {
  const { favorites, favorite } = useShop();
  const active = favorites.includes(id);

  return (
    <button
      type="button"
      className={`grid size-9 place-items-center rounded-full border border-[rgba(15,23,42,0.08)] bg-[rgba(255,255,255,0.9)] text-[var(--color-smart-blue-950)] shadow-[0_10px_24px_rgba(15,23,42,0.12)] backdrop-blur-sm transition-all duration-200 hover:scale-110 ${active ? 'text-[var(--color-smart-blue-600)]' : ''}`}
      aria-label={active ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void favorite(id);
      }}
    >
      <Heart size={19} fill={active ? 'currentColor' : 'none'} />
    </button>
  );
};
