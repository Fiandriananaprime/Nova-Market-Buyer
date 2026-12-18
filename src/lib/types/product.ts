import type { ProductImage, ProductVariant as SharedProductVariant } from '@Fiandriananaprime/nova_api_type/products';

export type { ProductImage };
export type ProductVariant = Required<Pick<SharedProductVariant, 'name' | 'values'>>;

export type Product = {
  id: string;
  name: string;
  brand: string | null;
  price: number;
  rating: number;
  reviewsCount: number;
  storeId: string;
  storeName: string;
  categoryId: string;
  categoryName?: string;
  images: ProductImage[] | string;
  stock: number;
  tags: string[];
  description: string;
  specs: Record<string, string>;
  variants: ProductVariant[];
};
export type ProductSummary = Product;
export type Review = {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  reply?: string;
};
