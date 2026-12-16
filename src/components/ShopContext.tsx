import {
  useCallback,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { catalogApi } from '../lib/api/catalog';
import { accountApi, cartApi } from '../lib/api/account';
import { buyerApi } from '../lib/api/buyer';
import { checkoutApi } from '../lib/api/checkout';
import type {
  Address,
  CartItem,
  Category,
  FavoriteProduct,
  Notification,
  Order,
  Product,
  Store,
} from '../lib/types';

type ShopState = {
  products: Product[];
  categories: Category[];
  stores: Store[];
  cart: Record<string, number>;
  cartItems: CartItem[];
  favorites: string[];
  favoriteProducts: FavoriteProduct[];
  followed: string[];
  orders: Order[];
  addresses: Address[];
  notifications: Notification[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  toast: string;
  add: (id: string, qty?: number) => Promise<void>;
  update: (id: string, qty: number) => Promise<void>;
  favorite: (id: string) => Promise<void>;
  follow: (id: string) => Promise<void>;
  notify: (text: string) => void;
  clear: () => Promise<void>;
  place: (order: Order) => Promise<void>;
  setAddresses: React.Dispatch<React.SetStateAction<Address[]>>;
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
};

const ShopContext = createContext<ShopState | null>(null);

export const useShop = () => {
  const value = useContext(ShopContext);
  if (!value) throw new Error('Shop provider missing');
  return value;
};

export const ShopProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoriteProducts, setFavoriteProducts] = useState<FavoriteProduct[]>([]);
  const [followed, setFollowed] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    void Promise.all([
      catalogApi.categories().then(setCategories),
      catalogApi.featuredProducts().then(setProducts),
      catalogApi.featuredStores().then(setStores),
      cartApi.get().then((value) => {
        setCartItems(value.items);
        setCart(
          Object.fromEntries(
            value.items.map((item) => [item.productId, item.qty]),
          ),
        );
      }),
      buyerApi.addresses().then(setAddresses),
      buyerApi.favorites().then((items) => {
        setFavoriteProducts(items);
        setFavorites(items.map((item) => item.id));
      }),
      buyerApi
        .followedStores()
        .then((items) => setFollowed(items.map((store) => store.id))),
      checkoutApi.orders().then((value) => setOrders(value.data)),
      accountApi.notifications().then((value) => setNotifications(value.data)),
    ]).catch((error: unknown) =>
      notify(
        error instanceof Error
          ? error.message
          : 'Impossible de charger les données',
      ),
    );
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timeout);
  }, [toast]);

  const notify = useCallback((text: string) => setToast(text), []);
  const add = async (id: string, qty = 1) => {
    const value = await cartApi.addItem({ productId: id, qty });
    setCart(
      Object.fromEntries(value.items.map((item) => [item.productId, item.qty])),
    );
    setCartItems(value.items);
    notify('Ajouté au panier');
  };
  const update = async (id: string, qty: number) => {
    const value =
      qty <= 0
        ? await cartApi.removeItem(id)
        : await cartApi.updateItem(id, { qty });
    setCart(
      Object.fromEntries(value.items.map((item) => [item.productId, item.qty])),
    );
  };
  const favorite = async (id: string) => {
    const active = favorites.includes(id);
    if (active) await buyerApi.unfavoriteProduct(id);
    else await buyerApi.favoriteProduct(id);
    const items = await buyerApi.favorites();
    setFavoriteProducts(items);
    setFavorites(items.map((item) => item.id));
  };
  const follow = async (id: string) => {
    const active = followed.includes(id);
    if (active) await buyerApi.unfollowStore(id);
    else await buyerApi.followStore(id);
    setFollowed((old) =>
      active ? old.filter((x) => x !== id) : [...old, id],
    );
  };
  const clear = async () => {
    await cartApi.clear();
    setCart({});
    setCartItems([]);
  };
  const place = async (order: Order) => {
    setOrders((old) => [order, ...old]);
    await clear();
    notify('Votre commande a été enregistrée');
  };

  return (
    <ShopContext.Provider
      value={{
        products,
        categories,
        stores,
        cart,
        cartItems,
        favorites,
        favoriteProducts,
        followed,
        orders,
        addresses,
        notifications,
        setOrders,
        toast,
        add,
        update,
        favorite,
        follow,
        notify,
        clear,
        place,
        setAddresses,
        setNotifications,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};
