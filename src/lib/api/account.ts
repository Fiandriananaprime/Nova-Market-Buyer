import { encodeId, request } from './client';
import type {
  Cart,
  NotificationPage,
  SecuritySettings,
  Session,
  User,
} from '../types';
export const accountApi = {
  profile: () => request<User>('/account/profile'),
  updateProfile: (body: Partial<User>) =>
    request('/account/profile', {
      method: 'PATCH',
      data: body,
    }),
  security: () => request<SecuritySettings>('/account/security'),
  sessions: () => request<Session[]>('/account/sessions'),
  notifications: (page = 1, limit = 20) =>
    request<NotificationPage>(
      `/account/notifications?page=${page}&limit=${limit}`,
    ),
  markNotificationRead: (id: string) =>
    request(`/account/notifications/${encodeId(id)}/read`, {
      method: 'PATCH',
    }),
  markAllNotificationsRead: () =>
    request('/account/notifications/read-all', { method: 'POST' }),
  deleteNotification: (id: string) =>
    request(`/account/notifications/${encodeId(id)}`, {
      method: 'DELETE',
    }),
};
export const cartApi = {
  get: async (): Promise<Cart> => {
    const cart = await request<
      Omit<Cart, 'items'> & {
        items: (Omit<Cart['items'][number], 'productName'> & { name: string })[];
      }
    >('/cart');
    return {
      ...cart,
      items: cart.items.map(({ name, ...item }) => ({
        ...item,
        productName: name,
      })),
    };
  },
  addItem: async (body: { productId: string; qty: number }) => {
    await request<unknown>('/cart/items', {
      method: 'POST',
      data: body,
    });
    return cartApi.get();
  },
  updateItem: async (id: string, body: { qty: number }) => {
    await request<unknown>(`/cart/items/${encodeId(id)}`, {
      method: 'PATCH',
      data: body,
    });
    return cartApi.get();
  },
  removeItem: async (id: string) => {
    await request<void>(`/cart/items/${encodeId(id)}`, { method: 'DELETE' });
    return cartApi.get();
  },
  clear: () => request('/cart', { method: 'DELETE' }),
};
export default accountApi;
