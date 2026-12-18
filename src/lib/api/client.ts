import axios, {
  AxiosError,
  type AxiosRequestConfig,
} from 'axios';
import i18n from '../../i18n';

export const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

export type ApiErrorPayload = {
  error?: { code?: string; message?: string; details?: unknown[] } | string;
  message?: string;
};
export class NovaApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, payload: ApiErrorPayload) {
    const error = payload?.error;
    const code = typeof error === 'object' ? error?.code : undefined;
    const notImplemented = status === 501 || code === 'NOT_IMPLEMENTED';
    const message = notImplemented
      ? i18n.t('common:comingSoon', { defaultValue: 'Bientôt disponible' })
      : (typeof error === 'string' ? error : error?.message) ||
        payload?.message ||
        `La requête a échoué (${status})`;
    super(message);
    this.name = 'NovaApiError';
    this.status = status;
    this.code = code;
  }
}

export const isNotImplementedError = (error: unknown): boolean =>
  error instanceof NovaApiError &&
  (error.status === 501 || error.code === 'NOT_IMPLEMENTED');

let csrfToken: string | null = null;
let csrfPromise: Promise<string | null> | null = null;
const responseCache = new Map<string, { value: unknown; cachedAt: number }>();
const MAX_CACHE_ENTRIES = 100;
const cacheLifetimeMs = 2 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 25000;

/**
 * Clears cached responses and the CSRF token. Call it on login, logout, or
 * whenever the session changes so data from one user never leaks to another.
 */
export const clearClientSessionState = () => {
  csrfToken = null;
  csrfPromise = null;
  responseCache.clear();
};

export const peekResponseCache = <T,>(path: string): T | undefined => {
  const cached = responseCache.get(path);
  if (!cached) return undefined;
  if (Date.now() - cached.cachedAt > cacheLifetimeMs) {
    responseCache.delete(path);
    return undefined;
  }
  return cached.value as T;
};

const cacheResponse = (path: string, value: unknown) => {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) responseCache.delete(oldestKey);
  }
  responseCache.set(path, { value, cachedAt: Date.now() });
};

const csrfExemptPaths = new Set([
  '/auth/register',
  '/auth/login',
  '/auth/forgot-password',
  '/auth/email/send-verification',
  '/auth/phone/send-verification',
]);

const isCsrfFailure = (status: number, payload: ApiErrorPayload | undefined) => {
  if (status !== 403) return false;
  const error = payload?.error;
  const text =
    typeof error === 'string'
      ? error
      : `${error?.code ?? ''} ${error?.message ?? ''}`;
  return /csrf/i.test(text);
};

export async function request<T>(
  path: string,
  config: AxiosRequestConfig = {},
): Promise<T> {
  const method = (config.method || 'GET').toUpperCase();
  if (method === 'GET') {
    const cached = peekResponseCache<T>(path);
    if (cached !== undefined) return cached;
  }
  if (method !== 'GET') responseCache.clear();

  const send = async (csrfOverride?: string | null) => {
    const headers: Record<string, string> = {
      ...(config.headers as Record<string, string>),
    };
    const needsCsrf =
      method !== 'GET' && method !== 'HEAD' && !csrfExemptPaths.has(path);
    if (needsCsrf) {
      const token = csrfOverride ?? (await getCsrfToken());
      if (token) headers['X-CSRF-Token'] = token;
    }
    return axios.request<T>({
      ...config,
      url: `${API_URL}${path}`,
      headers,
      withCredentials: true,
      timeout: REQUEST_TIMEOUT_MS,
      validateStatus: () => true,
    });
  };

  try {
    let response = await send();
    if (
      method !== 'GET' &&
      method !== 'HEAD' &&
      isCsrfFailure(response.status, response.data as ApiErrorPayload)
    ) {
      csrfToken = null;
      csrfPromise = null;
      response = await send(await getCsrfToken());
    }
    if (response.status === 401) responseCache.clear();
    if (response.status === 204) return undefined as T;
    if (response.status < 200 || response.status >= 300)
      throw new NovaApiError(
        response.status,
        response.data as ApiErrorPayload,
      );
    if (method === 'GET') cacheResponse(path, response.data);
    return response.data;
  } catch (error) {
    if (error instanceof NovaApiError) throw error;
    if (error instanceof AxiosError && error.response)
      throw new NovaApiError(
        error.response.status,
        error.response.data as ApiErrorPayload,
      );
    throw error;
  }
}

export async function getCsrfToken() {
  if (csrfToken) return csrfToken;
  if (!csrfPromise) {
    csrfPromise = axios
      .get<{ csrfToken?: string }>(`${API_URL}/auth/access/csrf`, {
        withCredentials: true,
        timeout: REQUEST_TIMEOUT_MS,
      })
      .then((response) => {
        csrfToken = response.data.csrfToken || null;
        return csrfToken;
      })
      .catch(() => {
        csrfToken = null;
        return null;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}
export const encodeId = (id: string) => encodeURIComponent(id);
export const json = (body: unknown): AxiosRequestConfig => ({
  method: 'POST',
  data: body,
});
export const patchJson = (body: unknown): AxiosRequestConfig => ({
  method: 'PATCH',
  data: body,
});
export const deleteRequest: AxiosRequestConfig = { method: 'DELETE' };
export const queryString = (
  query: Record<string, string | number | boolean | undefined>,
) => {
  const params = new URLSearchParams();
  Object.entries(query).forEach(
    ([key, value]) => value !== undefined && params.set(key, String(value)),
  );
  const result = params.toString();
  return result ? `?${result}` : '';
};

export type { ApiErrorPayload as ApiError };

export default request;
