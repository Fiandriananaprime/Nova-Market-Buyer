import { API_ORIGIN } from '../utils/api';
import { http, HttpResponse } from 'msw';
import { db, currentUserId, findProduct, findStore } from '../utils/mock-db';
import { notFound } from '../utils/responses';

const uid = () => currentUserId.value;

export const checkoutHandlers = [
  http.post(`${API_ORIGIN}/checkout`, async ({ request }) => {
    const body = (await request.json()) as any;
    const cart = db.carts[uid()] ?? { items: [], subtotal: 0 };
    const orderItems = cart.items.map((it: any) => ({
      productId: it.productId,
      productName: it.productName,
      image: it.image,
      price: it.price,
      qty: it.qty,
      sellerName: it.sellerName,
    }));
    const subtotal = orderItems.reduce((s: number, it: any) => s + it.price * it.qty, 0);
    const order: any = {
      id: `order-${Date.now()}`,
      buyerId: uid(),
      items: orderItems,
      subtotal,
      deliveryFee: body.deliveryMethod === 'express' ? 5000 : 2000,
      total: subtotal + (body.deliveryMethod === 'express' ? 5000 : 2000),
      status: 'pending',
      deliveryMethod: body.deliveryMethod ?? 'standard',
      paymentMethod: body.paymentMethod ?? 'mvola',
      paymentStatus: 'pending',
      note: body.note,
      address: body.addressId
        ? (db.addresses[uid()] ?? []).find((a: any) => a.id === body.addressId)
        : (db.addresses[uid()] ?? [])[0],
      createdAt: new Date().toISOString(),
      estimatedDelivery: null,
    };
    db.orders.push(order);
    db.carts[uid()] = { items: [], subtotal: 0 };
    return HttpResponse.json([order], { status: 201 });
  }),

  http.get(`${API_ORIGIN}/orders`, () => {
    const items = db.orders.filter((o) => o.buyerId === uid());
    return HttpResponse.json({ data: items });
  }),

  http.get(`${API_ORIGIN}/orders/:id`, ({ params }) => {
    const o = db.orders.find((x) => x.id === params.id);
    if (!o) return notFound();
    return HttpResponse.json(o);
  }),

  http.patch(`${API_ORIGIN}/orders/:id`, ({ params }) => {
    const o = db.orders.find((x) => x.id === params.id);
    if (!o) return notFound();
    o.status = 'cancelled';
    return HttpResponse.json(o);
  }),
];
