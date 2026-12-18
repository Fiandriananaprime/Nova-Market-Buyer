import { API_ORIGIN } from '../utils/api';
import { http, HttpResponse } from 'msw';
import { db, currentUserId, findUser } from '../utils/mock-db';
import { notFound, badRequest } from '../utils/responses';

const uid = () => currentUserId.value;

export const buyerHandlers = [
  http.get(`${API_ORIGIN}/buyer/profile`, () => {
    const u = findUser(uid());
    if (!u) return notFound();
    return HttpResponse.json({ ...u, addresses: u.addresses });
  }),

  http.get(`${API_ORIGIN}/buyer/addresses`, () => HttpResponse.json(db.addresses[uid()] ?? [])),
  http.post(`${API_ORIGIN}/buyer/addresses`, async ({ request }) => {
    const body = (await request.json()) as any;
    const addr = { id: `addr-${Date.now()}`, ...body, isDefault: body.isDefault ?? false };
    db.addresses[uid()] = [...(db.addresses[uid()] ?? []), addr];
    const u = findUser(uid());
    if (u) u.addresses = db.addresses[uid()];
    return HttpResponse.json(addr, { status: 201 });
  }),
  http.patch(`${API_ORIGIN}/buyer/addresses/:id`, async ({ params, request }) => {
    const body = (await request.json()) as any;
    const list = db.addresses[uid()] ?? [];
    const idx = list.findIndex((a) => a.id === params.id);
    if (idx < 0) return notFound();
    list[idx] = { ...list[idx], ...body };
    if (body.isDefault) list.forEach((a, i) => { if (i !== idx) a.isDefault = false; });
    db.addresses[uid()] = list;
    return HttpResponse.json(list[idx]);
  }),
  http.delete(`${API_ORIGIN}/buyer/addresses/:id`, ({ params }) => {
    const list = db.addresses[uid()] ?? [];
    db.addresses[uid()] = list.filter((a) => a.id !== params.id);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API_ORIGIN}/buyer/payment-methods`, () => HttpResponse.json(db.paymentMethods[uid()] ?? [])),
  http.post(`${API_ORIGIN}/buyer/payment-methods`, async ({ request }) => {
    const body = (await request.json()) as any;
    const pm = { id: `pm-${Date.now()}`, ...body, isDefault: body.isDefault ?? false };
    db.paymentMethods[uid()] = [...(db.paymentMethods[uid()] ?? []), pm];
    return HttpResponse.json(pm, { status: 201 });
  }),
  http.delete(`${API_ORIGIN}/buyer/payment-methods/:id`, ({ params }) => {
    db.paymentMethods[uid()] = (db.paymentMethods[uid()] ?? []).filter((p) => p.id !== params.id);
    return new HttpResponse(null, { status: 204 });
  }),
  http.patch(`${API_ORIGIN}/buyer/payment-methods/:id`, async ({ params, request }) => {
    const body = (await request.json()) as any;
    const list = db.paymentMethods[uid()] ?? [];
    const idx = list.findIndex((p) => p.id === params.id);
    if (idx < 0) return notFound();
    list[idx] = { ...list[idx], ...body };
    if (body.isDefault) list.forEach((p, i) => { if (i !== idx) p.isDefault = false; });
    db.paymentMethods[uid()] = list;
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API_ORIGIN}/buyer/preferences`, () => {
    const u = findUser(uid());
    return HttpResponse.json({
      lang: 'fr',
      theme: 'system',
      favoriteCategories: [],
      preferredDeliveryMethod: 'standard',
      personalizedRecommendations: true,
      showRecentlyViewed: true,
      notifications: {},
    });
  }),
  http.patch(`${API_ORIGIN}/buyer/preferences`, async ({ request }) => {
    const body = (await request.json()) as any;
    return HttpResponse.json(body);
  }),

  http.get(`${API_ORIGIN}/buyer/favorites/products`, () => {
    const favs = db.favorites[uid()] ?? new Set();
    const items = db.products
      .filter((p) => favs.has(p.id))
      .map((p) => ({
        id: p.id,
        name: p.name,
        rating: p.rating,
        reviewCount: p.reviewsCount,
        storeName: p.storeName,
        storeId: p.storeId,
        image: Array.isArray(p.images) ? (p.images[0]?.path ?? p.images[0] ?? '') : p.images,
      }));
    return HttpResponse.json(items);
  }),
  http.post(`${API_ORIGIN}/buyer/favorites/products/:id`, ({ params }) => {
    const favs = db.favorites[uid()] ?? new Set();
    favs.add(params.id as string);
    db.favorites[uid()] = favs;
    return HttpResponse.json({ productId: params.id, isFavorite: true });
  }),
  http.delete(`${API_ORIGIN}/buyer/favorites/products/:id`, ({ params }) => {
    const favs = db.favorites[uid()] ?? new Set();
    favs.delete(params.id as string);
    db.favorites[uid()] = favs;
    return HttpResponse.json({ productId: params.id, isFavorite: false });
  }),

  http.get(`${API_ORIGIN}/buyer/favorites/stores`, () => {
    const favs = db.followedStores[uid()] ?? new Set();
    return HttpResponse.json(db.stores.filter((s) => favs.has(s.id)));
  }),
  http.post(`${API_ORIGIN}/buyer/favorites/stores/:id`, ({ params }) => {
    const favs = db.followedStores[uid()] ?? new Set();
    favs.add(params.id as string);
    db.followedStores[uid()] = favs;
    return new HttpResponse(null, { status: 204 });
  }),
  http.delete(`${API_ORIGIN}/buyer/favorites/stores/:id`, ({ params }) => {
    const favs = db.followedStores[uid()] ?? new Set();
    favs.delete(params.id as string);
    db.followedStores[uid()] = favs;
    return new HttpResponse(null, { status: 204 });
  }),
];
