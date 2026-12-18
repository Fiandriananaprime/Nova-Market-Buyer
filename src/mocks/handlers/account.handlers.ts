import { API_ORIGIN } from '../utils/api';
import { http, HttpResponse } from 'msw';
import { db, currentUserId, findUser } from '../utils/mock-db';
import { notFound } from '../utils/responses';

const uid = () => currentUserId.value;

export const accountHandlers = [
  http.get(`${API_ORIGIN}/account/profile`, () => {
    const u = findUser(uid());
    if (!u) return notFound();
    const { password, ...safe } = u;
    return HttpResponse.json(safe);
  }),
  http.patch(`${API_ORIGIN}/account/profile`, async ({ request }) => {
    const body = (await request.json()) as any;
    const u = findUser(uid());
    if (!u) return notFound();
    Object.assign(u, body, { updatedAt: new Date().toISOString() });
    const { password, ...safe } = u;
    return HttpResponse.json(safe);
  }),
  http.get(`${API_ORIGIN}/account/security`, () => HttpResponse.json({
    twoFactorEnabled: false,
    emailVerified: true,
    phoneVerified: true,
    passwordLastChangedAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  })),
  http.get(`${API_ORIGIN}/account/sessions`, () => HttpResponse.json({ sessions: db.sessions[uid()] ?? [] })),
  http.delete(`${API_ORIGIN}/account/sessions/:id`, () => new HttpResponse(null, { status: 204 })),
  http.delete(`${API_ORIGIN}/account/sessions`, () => new HttpResponse(null, { status: 204 })),
  http.get(`${API_ORIGIN}/account/privacy`, () => HttpResponse.json({ profileVisibility: 'public', dataSharing: true })),
  http.put(`${API_ORIGIN}/account/privacy`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(body);
  }),
  http.get(`${API_ORIGIN}/account/consents`, () => HttpResponse.json({ marketings: true, analytics: true, personnalization: true })),
  http.patch(`${API_ORIGIN}/account/consents`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(body);
  }),
  http.post(`${API_ORIGIN}/account/2fa/setup`, () => HttpResponse.json({ secret: 'MOCKSECRET', otpauthUrl: 'otpauth://totp/Nova?secret=MOCKSECRET', qrCodeUrl: '' })),
  http.post(`${API_ORIGIN}/account/2fa/verify`, () => new HttpResponse(null, { status: 204 })),
  http.delete(`${API_ORIGIN}/account/2fa`, () => new HttpResponse(null, { status: 204 })),
  http.post(`${API_ORIGIN}/account/2fa/recovery-codes`, () => HttpResponse.json({ recoveryCodes: ['AAAA-BBBB', 'CCCC-DDDD'] })),

  http.get(`${API_ORIGIN}/account/notifications`, ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') || '1');
    const limit = Number(url.searchParams.get('limit') || '20');
    const list = db.notifications[uid()] ?? [];
    const total = list.length;
    const data = list.slice((page - 1) * limit, page * limit);
    return HttpResponse.json({ data, meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
  }),
  http.patch(`${API_ORIGIN}/account/notifications/:id`, ({ params }) => {
    const list = db.notifications[uid()] ?? [];
    const n = list.find((x) => x.id === params.id);
    if (n) n.read = true;
    return new HttpResponse(null, { status: 204 });
  }),
  http.patch(`${API_ORIGIN}/account/notifications`, () => {
    (db.notifications[uid()] ?? []).forEach((n) => (n.read = true));
    return new HttpResponse(null, { status: 204 });
  }),
  http.delete(`${API_ORIGIN}/account/notifications/:id`, ({ params }) => {
    db.notifications[uid()] = (db.notifications[uid()] ?? []).filter((n) => n.id !== params.id);
    return new HttpResponse(null, { status: 204 });
  }),

  // cart
  http.get(`${API_ORIGIN}/cart`, () => {
    const cart = db.carts[uid()] ?? { items: [], subtotal: 0 };
    const items = cart.items.map((it: any) => ({
      id: it.id,
      productId: it.productId,
      name: it.productName,
      productName: it.productName,
      price: it.price,
      qty: it.qty,
      image: it.image,
      sellerName: it.sellerName,
      stock: it.stock,
    }));
    const subtotal = items.reduce((s: number, it: any) => s + it.price * it.qty, 0);
    return HttpResponse.json({ items, subtotal });
  }),
  http.post(`${API_ORIGIN}/cart/items`, async ({ request }) => {
    const body = (await request.json()) as any;
    const p = db.products.find((x) => x.id === body.productId);
    if (!p) return notFound();
    const cart = db.carts[uid()] ?? { items: [], subtotal: 0 };
    const existing = cart.items.find((it: any) => it.productId === body.productId);
    if (existing) existing.qty += body.qty ?? 1;
    else
      cart.items.push({
        id: `ci-${Date.now()}`,
        productId: p.id,
        productName: p.name,
        image: Array.isArray(p.images) ? (p.images[0]?.path ?? p.images[0] ?? '') : p.images,
        price: p.price,
        qty: body.qty ?? 1,
        sellerName: p.storeName,
        stock: p.stock,
      });
    db.carts[uid()] = cart;
    return new HttpResponse(null, { status: 204 });
  }),
  http.patch(`${API_ORIGIN}/cart/items/:id`, async ({ params, request }) => {
    const body = (await request.json()) as any;
    const cart = db.carts[uid()];
    if (!cart) return notFound();
    const it = cart.items.find((x: any) => x.id === params.id);
    if (!it) return notFound();
    it.qty = body.qty;
    return new HttpResponse(null, { status: 204 });
  }),
  http.delete(`${API_ORIGIN}/cart/items/:id`, ({ params }) => {
    const cart = db.carts[uid()];
    if (cart) cart.items = cart.items.filter((x: any) => x.id !== params.id);
    return new HttpResponse(null, { status: 204 });
  }),
  http.delete(`${API_ORIGIN}/cart`, () => {
    db.carts[uid()] = { items: [], subtotal: 0 };
    return new HttpResponse(null, { status: 204 });
  }),
];
