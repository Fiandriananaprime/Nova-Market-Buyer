export const money = (amount: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'MGA',
    maximumFractionDigits: 0,
  }).format(amount);

export const date = (value: string) =>
  new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
  }).format(new Date(value));

export const productImages = (
  image: string | { path: string; isDefault?: boolean }[] | undefined,
): string[] => {
  if (!image) return [];
  if (typeof image === 'string') return image.trim() ? [image.trim()] : [];
  return [...image]
    .sort((a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault)))
    .map((item) => item.path?.trim())
    .filter((path): path is string => Boolean(path));
};

export const imageUrl = (
  image: string | { path: string; isDefault?: boolean }[] | undefined,
): string | undefined => productImages(image)[0];
