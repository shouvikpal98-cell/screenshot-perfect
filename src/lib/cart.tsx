import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { cartTotals, useCatalog, type CartTotals, type Product } from "@/lib/catalog";
import { productImage } from "@/lib/product-images";

const STORAGE_KEY = "farm-store-cart-v1";
export const MAX_QUANTITY = 99;

export type CartItem = { slug: string; name: string; size: string; quantity: number };

type CartContextValue = {
  items: CartItem[];
  /** False until the saved cart has been read in the browser. */
  ready: boolean;
  count: number;
  add: (product: Product, size: string, quantity: number) => void;
  setQuantity: (slug: string, size: string, quantity: number) => void;
  remove: (slug: string, size: string) => void;
  clear: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const clamp = (quantity: number) => Math.max(1, Math.min(MAX_QUANTITY, Math.round(quantity)));

function readStored(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const items: CartItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object") continue;
      const record = entry as Record<string, unknown>;
      const { slug, name, size, quantity } = record;
      if (typeof slug === "string" && typeof name === "string" && typeof size === "string" && typeof quantity === "number" && quantity > 0) {
        items.push({ slug, name, size, quantity: clamp(quantity) });
      }
    }
    return items;
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setItems(readStored());
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setItems(readStored());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage full or blocked: the cart still works for this visit */
    }
  }, [items, ready]);

  const add = useCallback((product: Product, size: string, quantity: number) => {
    setItems((current) => {
      const index = current.findIndex((item) => item.slug === product.slug && item.size === size);
      const existing = current[index];
      if (existing) {
        const next = [...current];
        next[index] = { ...existing, quantity: clamp(existing.quantity + quantity) };
        return next;
      }
      return [...current, { slug: product.slug, name: product.name, size, quantity: clamp(quantity) }];
    });
  }, []);

  const setQuantity = useCallback((slug: string, size: string, quantity: number) => {
    setItems((current) =>
      quantity < 1
        ? current.filter((item) => !(item.slug === slug && item.size === size))
        : current.map((item) => (item.slug === slug && item.size === size ? { ...item, quantity: clamp(quantity) } : item)),
    );
  }, []);

  const remove = useCallback((slug: string, size: string) => {
    setItems((current) => current.filter((item) => !(item.slug === slug && item.size === size)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
      drawerOpen,
      setDrawerOpen,
    }),
    [items, ready, add, setQuantity, remove, clear, drawerOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}

export type CartLine = CartItem & {
  key: string;
  /** Live price from the catalog, never a stored one. */
  price: number | null;
  image: string;
  /** False when the product or pack size is no longer offered. */
  stillOffered: boolean;
};

export function useCartLines(): { lines: CartLine[]; totals: CartTotals } {
  const { items } = useCart();
  const { products } = useCatalog();
  return useMemo(() => {
    const lines = items.map((item): CartLine => {
      const product = products.find((p) => p.slug === item.slug);
      const variant = product?.variants.find((v) => v.size === item.size);
      return {
        ...item,
        name: product?.name ?? item.name,
        key: `${item.slug}__${item.size}`,
        price: variant?.price ?? null,
        image: productImage(product ?? { slug: item.slug, images: [] }),
        stillOffered: Boolean(variant?.available),
      };
    });
    return { lines, totals: cartTotals(lines) };
  }, [items, products]);
}
