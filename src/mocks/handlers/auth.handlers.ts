import { API_ORIGIN } from '../utils/api';
import { http, HttpResponse } from 'msw';
import { db, currentUserId, findUser } from '../utils/mock-db';
import { ok, badRequest, unauthorized, notFound } from '../utils/responses';

const API = '';

export const authHandlers = [
  http.get(`${API_ORIGIN}/auth/access/csrf`, () =>
    HttpResponse.json({ csrfToken: 'mock-csrf-token' }),
  ),

  http.post(`${API_ORIGIN}/auth/register`, async ({ request }) => {
    const body = (await request.json()) as any;
    const user: any = {
      id: `user-${db.users.length + 1}`,
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email ?? null,
      phone: body.phone ?? null,
      role: 'buyer',
      status: 'active',
      avatarUrl: null,
      emailVerified: false,
      phoneVerified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastLoginAt: null,
      password: body.password,
      addresses: [],
    };
    db.users.push(user);
    currentUserId.value = user.id;
    db.carts[user.id] = { items: [], subtotal: 0 };
    db.addresses[user.id] = [];
    db.favorites[user.id] = new Set();
    db.followedStores[user.id] = new Set();
    db.notifications[user.id] = [];
    db.paymentMethods[user.id] = [];
    db.sessions[user.id] = [];
    const { password, ...safe } = user;
    return HttpResponse.json(safe, { status: 201 });
  }),

  http.post(`${API_ORIGIN}/auth/login`, async ({ request }) => {
    const body = (await request.json()) as any;
    const user = db.users.find(
      (u) =>
        (u.email === body.identifier || u.phone === body.identifier) &&
        u.password === body.password,
    );
    if (!user) {
      return HttpResponse.json(
        { error: { code: 'INVALID_CREDENTIALS', message: 'invalid credentials' } },
        { status: 401 },
      );
    }
    currentUserId.value = user.id;
    user.lastLoginAt = new Date().toISOString();
    const { password, ...safe } = user;
    return HttpResponse.json(safe);
  }),

  http.post(`${API_ORIGIN}/auth/logout`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${API_ORIGIN}/auth/refresh`, () => {
    const user = findUser(currentUserId.value);
    if (!user) return unauthorized();
    return HttpResponse.json({ user: (({ password, ...rest }) => rest)(user), expiresAt: new Date(Date.now() + 3600000).toISOString() });
  }),

  http.post(`${API_ORIGIN}/auth/forgot-password`, async () => {
    return HttpResponse.json({ ok: true });
  }),

  http.post(`${API_ORIGIN}/auth/email/verify`, async () => {
    const user = findUser(currentUserId.value);
    if (user) user.emailVerified = true;
    return HttpResponse.json({ ok: true });
  }),

  http.post(`${API_ORIGIN}/auth/phone/verify`, async () => {
    const user = findUser(currentUserId.value);
    if (user) user.phoneVerified = true;
    return HttpResponse.json({ ok: true });
  }),

  http.get(`${API_ORIGIN}/auth/me`, () => {
    const user = findUser(currentUserId.value);
    if (!user) return unauthorized();
    return HttpResponse.json({
      userId: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      adminRole: null,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
    });
  }),

  http.post(`${API_ORIGIN}/auth/sudo/:channel`, () => HttpResponse.json({ ok: true })),
  http.post(`${API_ORIGIN}/auth/sudo/:channel/verify`, () => HttpResponse.json({ ok: true })),

  http.get(`${API_ORIGIN}/auth/oauth/:provider/start`, ({ request }) => {
    const url = new URL(request.url);
    return HttpResponse.redirect(url.origin + '/', 302);
  }),
];
