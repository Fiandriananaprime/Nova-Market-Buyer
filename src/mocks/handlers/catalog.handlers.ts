import { API_ORIGIN } from '../utils/api';
import { http, HttpResponse } from 'msw';
import { db, findStore, findProduct, findCategory } from '../utils/mock-db';
import { ok, notFound, paginate, parsePage } from '../utils/responses';

const wrapPage = (items: any[], url: URL) => {
  const { page, limit } = parsePage(url);
  return paginate(items, page, limit);
};

export const catalogHandlers = [
  http.get(`${API_ORIGIN}/categories`, () => HttpResponse.json(db.categories)),

  http.get(`${API_ORIGIN}/products/featured`, () =>
    HttpResponse.json(db.products.slice(0, 4)),
  ),

  http.get(`${API_ORIGIN}/products`, ({ request }) => {
    const url = new URL(request.url);
    let items = [...db.products];
    const search = url.searchParams.get('search');
    const categoryId = url.searchParams.get('categoryId') || url.searchParams.get('category');
    const storeId = url.searchParams.get('storeId') || url.searchParams.get('store');
    if (search) items = items.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
    if (categoryId) items = items.filter((p) => p.categoryId === categoryId);
    if (storeId) items = items.filter((p) => p.storeId === storeId);
    return HttpResponse.json(wrapPage(items, url));
  }),

  http.get(`${API_ORIGIN}/products/:id`, ({ params }) => {
    const p = findProduct(params.id as string);
    if (!p) return notFound();
    return HttpResponse.json(p);
  }),

  http.get(`${API_ORIGIN}/products/:id/related`, ({ params, request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get('limit') || '4');
    const p = findProduct(params.id as string);
    if (!p) return notFound();
    const related = db.products.filter((x) => x.id !== p.id && x.categoryId === p.categoryId).slice(0, limit);
    return HttpResponse.json({ data: related });
  }),

  http.get(`${API_ORIGIN}/products/:id/reviews`, ({ params, request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    const p = findProduct(params.id as string);
    if (!p) return notFound();
    return HttpResponse.json({ data: [], meta: { page, limit, total: 0, totalPages: 1 } });
  }),

  http.get(`${API_ORIGIN}/stores/featured`, () => HttpResponse.json(db.stores.slice(0, 4))),

  http.get(`${API_ORIGIN}/stores`, ({ request }) => {
    const url = new URL(request.url);
    let items = [...db.stores];
    const search = url.searchParams.get('search');
    if (search) items = items.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));
    return HttpResponse.json(wrapPage(items, url));
  }),

  http.get(`${API_ORIGIN}/stores/:id`, ({ params }) => {
    const s = findStore(params.id as string);
    if (!s) return notFound();
    return HttpResponse.json(s);
  }),

  http.get(`${API_ORIGIN}/stores/:id/products`, ({ params, request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get('limit') || '20');
    const items = db.products.filter((p) => p.storeId === params.id).slice(0, limit);
    return HttpResponse.json({ data: items });
  }),

  http.get(`${API_ORIGIN}/stores/:id/reviews`, ({ params, request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    return HttpResponse.json({ data: [], meta: { page, limit, total: 0, totalPages: 1 } });
  }),
];
