import { encodeId, patchJson, request } from './client';
import type {
  Address,
  AddPaymentMethodRequest,
  BuyerPreferences,
  BuyerProfile,
  FavoriteProduct,
  FavoriteToggleResponse,
  PaymentMethod,
  Store,
} from '../types';
export const buyerApi = {
  profile: () => request<BuyerProfile>('/buyer/profile'),
  addresses: () => request<Address[]>('/buyer/addresses'),
  addAddress: (body: Partial<Address>) =>
    request<Address>('/buyer/addresses', {
      method: 'POST',
      data: body,
    }),
  updateAddress: (id: string, body: Partial<Address>) =>
    request<Address>(`/buyer/addresses/${encodeId(id)}`, patchJson(body)),
  deleteAddress: (id: string) =>
    request(`/buyer/addresses/${encodeId(id)}`, { method: 'DELETE' }),
  setDefaultAddress: (id: string) =>
    request(`/buyer/addresses/${encodeId(id)}`, {
      method: 'PATCH',
      data: { isDefault: true },
    }),
  paymentMethods: () => request<PaymentMethod[]>('/buyer/payment-methods'),
  addPaymentMethod: (body: AddPaymentMethodRequest) =>
    request<PaymentMethod>('/buyer/payment-methods', {
      method: 'POST',
      data: body,
    }),
  deletePaymentMethod: (id: string) =>
    request<void>(`/buyer/payment-methods/${encodeId(id)}`, {
      method: 'DELETE',
    }),
  setDefaultPaymentMethod: (id: string) =>
    request<void>(`/buyer/payment-methods/${encodeId(id)}`, {
      method: 'PATCH',
      data: { isDefault: true },
    }),
  preferences: () => request<BuyerPreferences>('/buyer/preferences'),
  updatePreferences: (body: Partial<BuyerPreferences>) =>
    request<BuyerPreferences>('/buyer/preferences', {
      method: 'PATCH',
      data: body,
    }),
  favorites: () => request<FavoriteProduct[]>('/buyer/favorites/products'),
  followedStores: () => request<Store[]>('/buyer/favorites/stores'),
  favoriteProduct: (id: string) =>
    request<FavoriteToggleResponse>(
      `/buyer/favorites/products/${encodeId(id)}`,
      { method: 'POST' },
    ),
  unfavoriteProduct: (id: string) =>
    request<FavoriteToggleResponse>(
      `/buyer/favorites/products/${encodeId(id)}`,
      { method: 'DELETE' },
    ),
  followStore: (id: string) =>
    request(`/buyer/favorites/stores/${encodeId(id)}`, { method: 'POST' }),
  unfollowStore: (id: string) =>
    request(`/buyer/favorites/stores/${encodeId(id)}`, { method: 'DELETE' }),
};
export default buyerApi;
