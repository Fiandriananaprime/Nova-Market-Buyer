import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthPage } from './auth/AuthPage';
import { CheckoutPage } from './cart/CheckoutPage';

const mocks = vi.hoisted(() => ({
  NovaApiError: class extends Error {
    code: string;
    constructor(message: string, code: string) {
      super(message);
      this.code = code;
    }
  },
  shop: {
    cartItems: [] as Array<{
      id: string;
      productId: string;
      productName: string;
      sellerName: string;
      qty: number;
      price: number;
      image: string;
    }>,
    addresses: [] as Array<{
      id: string;
      label: string;
      isDefault: boolean;
      recipientName: string;
      phone: string;
      street: string;
      city: string;
    }>,
    notify: vi.fn(),
  },
  createOrder: vi.fn(),
  login: vi.fn(),
  oauthStartUrl: vi.fn((provider: string) => `/auth/oauth/${provider}/start`),
  register: vi.fn(),
  forgotPassword: vi.fn(),
  verifyEmail: vi.fn(),
  verifyPhone: vi.fn(),
}));

vi.mock('../components/ui', () => ({
  Button: ({
    children,
    disabled,
    onClick,
    type = 'button',
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button type={type} disabled={disabled} onClick={onClick} {...props}>
      {children}
    </button>
  ),
  Field: ({
    label,
    ...props
  }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) => (
    <label>
      {label}
      <input {...props} />
    </label>
  ),
  PageTitle: ({ title }: { title: string }) => <h1>{title}</h1>,
  Empty: () => <div />,
  useShop: () => mocks.shop,
}));

vi.mock('../lib/api/checkout', () => ({
  checkoutApi: { createOrder: mocks.createOrder },
}));

vi.mock('../lib/api', () => ({
  AUTH_STATE_CHANGED_EVENT: 'auth-state-changed',
  NovaApiError: mocks.NovaApiError,
  authApi: {
    login: mocks.login,
    oauthStartUrl: mocks.oauthStartUrl,
    register: mocks.register,
    forgotPassword: mocks.forgotPassword,
    verifyEmail: mocks.verifyEmail,
    verifyPhone: mocks.verifyPhone,
  },
}));

vi.mock('../lib/wickerBasketModel', () => ({
  WICKER_BASKET_WARMUP_EVENT: 'basket-warmup',
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const cartItem = {
  id: 'item-1',
  productId: 'product-1',
  productName: 'Market basket',
  sellerName: 'Local seller',
  qty: 2,
  price: 2500,
  image: '',
};

const address = {
  id: 'address-1',
  label: 'Home',
  isDefault: true,
  recipientName: 'Ada Buyer',
  phone: '+261340000000',
  street: '1 Market Road',
  city: 'Antananarivo',
};

const renderCheckout = () =>
  render(
    <MemoryRouter initialEntries={['/checkout']}>
      <Routes>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders/:id" element={<p>Order detail reached</p>} />
      </Routes>
    </MemoryRouter>,
  );

const continueToConfirmation = () => {
  fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));
  fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));
  fireEvent.change(screen.getByLabelText('extra.paymentPhoneLabel'), {
    target: { value: '+261340000000' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));
};

describe('buyer critical flows', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.shop.cartItems = [cartItem];
    mocks.shop.addresses = [address];
  });

  afterEach(() => {
    cleanup();
  });

  it('creates one order, disables repeat submission, and navigates to its details', async () => {
    let resolveOrder!: (orders: Array<{ id: string }>) => void;
    mocks.createOrder.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveOrder = resolve;
        }),
    );
    renderCheckout();
    continueToConfirmation();

    const confirmButton = screen.getByRole('button', { name: 'actions.confirm' });
    fireEvent.click(confirmButton);
    expect((confirmButton as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(confirmButton);
    expect(mocks.createOrder).toHaveBeenCalledTimes(1);
    expect(mocks.createOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        addressId: 'address-1',
        deliveryMethod: 'standard',
        paymentMethod: 'mvola',
        paymentPhoneNumber: '+261340000000',
      }),
    );

    await act(async () => resolveOrder([{ id: 'order-1' }]));
    expect(await screen.findByText('Order detail reached')).toBeTruthy();
  });

  it('shows a recoverable error when order creation fails and permits a retry', async () => {
    mocks.createOrder.mockRejectedValueOnce(new Error('upstream unavailable'));
    mocks.createOrder.mockResolvedValueOnce([{ id: 'order-2' }]);
    renderCheckout();
    continueToConfirmation();

    fireEvent.click(screen.getByRole('button', { name: 'actions.confirm' }));
    expect((await screen.findByRole('alert')).textContent).toContain(
      'extra.checkoutError',
    );
    expect(
      (screen.getByRole('button', { name: 'actions.confirm' }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'actions.confirm' }));
    expect(await screen.findByText('Order detail reached')).toBeTruthy();
    expect(mocks.createOrder).toHaveBeenCalledTimes(2);
  });

  it('does not navigate when the server returns no created order', async () => {
    mocks.createOrder.mockResolvedValue([]);
    renderCheckout();
    continueToConfirmation();

    fireEvent.click(screen.getByRole('button', { name: 'actions.confirm' }));
    expect((await screen.findByRole('alert')).textContent).toContain(
      'extra.checkoutError',
    );
    expect(screen.getByText('Finaliser ma commande')).toBeTruthy();
  });

  it('requires a delivery address before checkout can advance', () => {
    mocks.shop.addresses = [];
    renderCheckout();

    fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));

    expect(screen.getByRole('alert').textContent).toContain(
      'extra.chooseAddressError',
    );
    expect(screen.queryByRole('button', { name: 'actions.confirm' })).toBeNull();
  });

  it('does not advance from payment until a mobile payment phone is supplied', () => {
    renderCheckout();
    fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));
    fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));
    fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));

    expect(screen.getByRole('alert').textContent).toContain(
      'extra.paymentPhoneError',
    );
    expect(screen.queryByRole('button', { name: 'actions.confirm' })).toBeNull();
  });

  it('renders Google and Facebook OAuth entry points with return URLs', () => {
    render(
      <MemoryRouter initialEntries={['/auth/login']}>
        <Routes>
          <Route path="/auth/login" element={<AuthPage mode="login" />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', { name: 'Continuer avec Google' }).getAttribute('href'),
    ).toBe('/auth/oauth/google/start');
    expect(
      screen.getByRole('link', { name: 'Continuer avec Facebook' }).getAttribute('href'),
    ).toBe('/auth/oauth/facebook/start');
    expect(mocks.oauthStartUrl).toHaveBeenCalledWith('google', {
      successRedirect: expect.any(String),
      failureRedirect: expect.any(String),
    });
    expect(mocks.oauthStartUrl).toHaveBeenCalledWith('facebook', {
      successRedirect: expect.any(String),
      failureRedirect: expect.any(String),
    });
  });

  it('logs in and signals authenticated state only after the API succeeds', async () => {
    mocks.login.mockResolvedValue({});
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent');
    render(
      <MemoryRouter initialEntries={['/auth/login']}>
        <Routes>
          <Route path="/auth/login" element={<AuthPage mode="login" />} />
          <Route path="/" element={<p>Buyer home</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText('E-mail ou téléphone'), {
      target: { value: 'buyer@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Mot de passe'), {
      target: { value: 'correct horse battery staple' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    expect(await screen.findByText('Buyer home')).toBeTruthy();
    expect(mocks.login).toHaveBeenCalledWith({
      identifier: 'buyer@example.test',
      password: 'correct horse battery staple',
    });
    expect(dispatchSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'auth-state-changed' }),
    );
    expect(dispatchSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'basket-warmup' }),
    );
  });

  it('keeps failed login on the form and does not announce an authenticated state', async () => {
    mocks.login.mockRejectedValue(
      new mocks.NovaApiError('invalid credentials', 'INVALID_CREDENTIALS'),
    );
    const dispatchSpy = vi.spyOn(window, 'dispatchEvent');
    render(
      <MemoryRouter initialEntries={['/auth/login']}>
        <Routes>
          <Route path="/auth/login" element={<AuthPage mode="login" />} />
          <Route path="/" element={<p>Buyer home</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.change(screen.getByLabelText('E-mail ou téléphone'), {
      target: { value: 'buyer@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Mot de passe'), {
      target: { value: 'wrong-password' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    await waitFor(() =>
      expect(mocks.shop.notify).toHaveBeenCalledWith(
        'E-mail, téléphone ou mot de passe incorrect.',
      ),
    );
    expect(dispatchSpy).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'auth-state-changed' }),
    );
    expect(screen.getByLabelText('Mot de passe')).toBeTruthy();
  });
});
