import { http, HttpResponse } from 'msw';

export const json = (body: any, init?: ResponseInit) =>
  HttpResponse.json(body, init);

export const ok = (body: any) => HttpResponse.json(body, { status: 200 });

export const created = (body: any) =>
  HttpResponse.json(body, { status: 201 });

export const noContent = () => new HttpResponse(null, { status: 204 });

export const notFound = (message = 'Not found') =>
  HttpResponse.json({ error: { code: 'NOT_FOUND', message } }, { status: 404 });

export const badRequest = (message = 'Bad request', details?: unknown) =>
  HttpResponse.json(
    { error: { code: 'BAD_REQUEST', message, details } },
    { status: 400 },
  );

export const unauthorized = (message = 'Unauthorized') =>
  HttpResponse.json({ error: { code: 'UNAUTHORIZED', message } }, { status: 401 });

export const forbidden = (message = 'Forbidden') =>
  HttpResponse.json({ error: { code: 'FORBIDDEN', message } }, { status: 403 });

export const csrfFailure = () =>
  HttpResponse.json(
    { error: { code: 'CSRF_TOKEN_INVALID', message: 'CSRF token invalid' } },
    { status: 403 },
  );

export const serverError = (message = 'Internal server error') =>
  HttpResponse.json({ error: { code: 'INTERNAL_ERROR', message } }, { status: 500 });

export const paginate = <T,>(
  items: T[],
  page = 1,
  limit = 20,
): { data: T[]; meta: { page: number; limit: number; total: number; totalPages: number } } => {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const data = items.slice(start, start + limit);
  return { data, meta: { page, limit, total, totalPages } };
};

export const parsePage = (url: URL) => {
  const page = Number(url.searchParams.get('page') || '1');
  const limit = Number(url.searchParams.get('limit') || '20');
  return { page: Number.isFinite(page) && page > 0 ? page : 1, limit: Number.isFinite(limit) && limit > 0 ? limit : 20 };
};
