import axios, {
  AxiosError,
  type AxiosRequestConfig,
} from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL.replace(/\/+$/, '');
export const API_URL = /\/v2$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/v2`;

export type ApiErrorPayload = {
  error?: { code?: string; message?: string; details?: unknown[] };
};
export class NovaApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.error?.message || `La requête a échoué (${status})`);
    this.name = 'NovaApiError';
    this.status = status;
    this.code = payload.error?.code;
  }
}

let csrfToken: string | null = null;
const responseCache = new Map<string, { value: unknown; cachedAt: number }>();
const cacheLifetimeMs = 2 * 60 * 1000;
export const peekResponseCache = <T,>(path: string): T | undefined => {
  const cached = responseCache.get(path);
  if (!cached) return undefined;
  if (Date.now() - cached.cachedAt > cacheLifetimeMs) {
    responseCache.delete(path);
    return undefined;
  }
  return cached.value as T;
};
const csrfExemptPaths = new Set([
  '/auth/register',
  '/auth/login',
  '/auth/forgot-password',
  '/auth/email/send-verification',
  '/auth/phone/send-verification',
]);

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
  const headers: Record<string, string> = { ...(config.headers as Record<string, string>) };
  if (
    method !== 'GET' &&
    method !== 'HEAD' &&
    !csrfExemptPaths.has(path)
  ) {
    csrfToken ||= await getCsrfToken();
    if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
  }
  try {
    const response = await axios.request<T>({
      ...config,
      url: `${API_URL}${path}`,
      headers,
      withCredentials: true,
      validateStatus: () => true,
    });
    if (response.status === 204) return undefined as T;
    if (response.status < 200 || response.status >= 300)
      throw new NovaApiError(
        response.status,
        response.data as ApiErrorPayload,
      );
    if (method === 'GET') responseCache.set(path, { value: response.data, cachedAt: Date.now() });
    return response.data;
  } catch (error) {
    if (error instanceof NovaApiError) throw error;
    if (error instanceof AxiosError && error.response)
      throw new NovaApiError(error.response.status, error.response.data);
    throw error;
  }
}
export async function getCsrfToken() {
  if (csrfToken) return csrfToken;
  try {
    const response = await axios.get<{ csrfToken?: string }>(
      `${API_URL}/auth/access/csrf`,
      {
        withCredentials: true,
      },
    );
    csrfToken = response.data.csrfToken || null;
  } catch {
    csrfToken = null;
  }
  return csrfToken;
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
