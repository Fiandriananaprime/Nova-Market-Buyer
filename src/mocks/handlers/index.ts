import '../data/seed';
import { authHandlers } from './auth.handlers';
import { catalogHandlers } from './catalog.handlers';
import { buyerHandlers } from './buyer.handlers';
import { accountHandlers } from './account.handlers';
import { checkoutHandlers } from './checkout.handlers';

export const handlers = [
  ...authHandlers,
  ...catalogHandlers,
  ...buyerHandlers,
  ...accountHandlers,
  ...checkoutHandlers,
];
