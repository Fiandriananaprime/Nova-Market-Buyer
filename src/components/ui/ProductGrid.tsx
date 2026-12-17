import type { ProductSummary } from '../../lib/types';
import { ProductCard } from './ProductCard';

export const ProductGrid = ({ items }: { items: ProductSummary[] }) => (
  <div className="grid grid-cols-4 gap-[22px] max-[800px]:grid-cols-2">
    {items.map((item) => (
      <ProductCard product={item} key={item.id} />
    ))}
  </div>
);
