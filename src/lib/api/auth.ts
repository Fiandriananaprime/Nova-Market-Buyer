import { API_URL, clearClientSessionState, request } from './client';
import type { AuthMe, AuthRefreshResponse, User } from '../types';
export const AUTH_STATE_CHANGED_EVENT = 'nova-auth-state-changed';

export const authApi = {
  register: (body: {
    firstName: string;
    lastName: string;
    password: string;
    email?: string;
    phone?: string;
  }) =>
    request<User>('/auth/register', { method: 'POST', data: body }).then(
      (user) => {
        clearClientSessionState();
        return user;
      },
    ),
  login: (body: { identifier: string; password: string; remember?: boolean }) =>
    request<User>('/auth/login', { method: 'POST', data: body }).then(
      (user) => {
        // Never reuse cached data or CSRF tokens from a previous session.
        clearClientSessionState();
        return user;
      },
    ),
  logout: async () => {
    try {
      await request<void>('/auth/logout', { method: 'POST' });
    } finally {
      clearClientSessionState();
    }
  },
  refresh: () => request<AuthRefreshResponse>('/auth/refresh', { method: 'POST' }),
  forgotPassword: (identifier: string) =>
    request('/auth/forgot-password', {
      method: 'POST',
      data: { identifier },
    }),
  verifyEmail: (code: string) =>
    request('/auth/email/verify', {
      method: 'POST',
      data: { code },
    }),
  verifyPhone: (code: string) =>
    request('/auth/phone/verify', {
      method: 'POST',
      data: { code },
    }),
  me: () => request<AuthMe>('/auth/me'),
  oauthStartUrl: (
    provider: 'google' | 'facebook',
    redirects?: { successRedirect?: string; failureRedirect?: string },
  ) => {
    const params = new URLSearchParams();
    if (redirects?.successRedirect) {
      params.set('success_redirect', redirects.successRedirect);
    }
    if (redirects?.failureRedirect) {
      params.set('failure_redirect', redirects.failureRedirect);
    }
    const query = params.toString();
    return `${API_URL}/auth/oauth/${provider}/start${query ? `?${query}` : ''}`;
  },
};
export default authApi;
