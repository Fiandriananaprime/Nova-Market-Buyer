import { encodeId, request } from './client';
import type {
  Cart,
  ConsentSettings,
  NotificationPage,
  PrivacySettings,
  SecuritySettings,
  Session,
  User,
} from '../types';
export const accountApi = {
  profile: () => request<User>('/account/profile'),
  updateProfile: (body: Partial<User>) =>
    request<User>('/account/profile', { method: 'PATCH', data: body }),
  security: () => request<SecuritySettings>('/account/security'),
  sessions: async () => {
    const response = await request<{ sessions: Session[] }>('/account/sessions');
    return response.sessions;
  },
  deleteSession: (id: string) =>
    request<void>(`/account/sessions/${encodeId(id)}`, {
      method: 'DELETE',
    }),
  changePassword: (password: string) =>
    request<void>('/account/profile', {
      method: 'PATCH',
      data: { password },
    }),
  privacy: () => request<PrivacySettings>('/account/privacy'),
  updatePrivacy: (body: PrivacySettings) =>
    request<PrivacySettings>('/account/privacy', { method: 'PUT', data: body }),
  consents: () => request<Partial<ConsentSettings>>('/account/consents'),
  updateConsents: (body: ConsentSettings) =>
    request<ConsentSettings>('/account/consents', { method: 'PATCH', data: body }),
  revokeOtherSessions: () =>
    request<void>('/account/sessions', { method: 'DELETE' }),
  requestEmailChange: (email: string) =>
    request<void>('/account/profile', { method: 'PATCH', data: { email } }),
  confirmEmailChange: (code: string) =>
    request<void>('/account/profile/verify', {
      method: 'POST',
      data: { code, channel: 'email' },
    }),
  sendSudoCode: (channel: 'email' | 'phone') =>
    request<void>(`/auth/sudo/${channel}`, { method: 'POST' }),
  verifySudoCode: (channel: 'email' | 'phone', code: string) =>
    request<void>(`/auth/sudo/${channel}/verify`, { method: 'POST', data: { code } }),
  setupTwoFactor: () =>
    request<{ secret: string; otpauthUrl: string; qrCodeUrl?: string }>('/account/2fa/setup', { method: 'POST' }),
  verifyTwoFactor: (code: string) =>
    request<void>('/account/2fa/verify', { method: 'POST', data: { code } }),
  disableTwoFactor: () =>
    request<void>('/account/2fa', { method: 'DELETE' }),
  regenerateRecoveryCodes: () =>
    request<{ recoveryCodes: string[] }>('/account/2fa/recovery-codes', { method: 'POST' }),
  notifications: (page = 1, limit = 20) =>
    request<NotificationPage>(
      `/account/notifications?page=${page}&limit=${limit}`,
    ),
  markNotificationRead: (id: string) =>
    request(`/account/notifications/${encodeId(id)}`, {
      method: 'PATCH',
    }),
  markAllNotificationsRead: () =>
    request('/account/notifications', { method: 'PATCH' }),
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
