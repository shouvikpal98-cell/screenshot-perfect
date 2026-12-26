import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { defaultSettings, mergeSettings, type SiteSettings } from "@/config/brand";
import { supabase } from "@/integrations/supabase/client";
import { formatRupees } from "@/lib/whatsapp";

export type Variant = { size: string; price: number | null; available: boolean };

export type Product = {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  description: string;
  processing: string | null;
  storage: string | null;
  altNames: string[];
  variants: Variant[];
  images: string[];
  featured: boolean;
  sortOrder: number;
  status: string;
};

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  sortOrder: number;
  imageUrl: string | null;
};

export type Catalog = { settings: SiteSettings; categories: Category[]; products: Product[] };

export function parseVariants(raw: unknown): Variant[] {
  if (!Array.isArray(raw)) return [];
  const variants: Variant[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const size = typeof record["size"] === "string" ? record["size"].trim() : "";
    if (!size) continue;
    const price = typeof record["price"] === "number" && record["price"] > 0 ? record["price"] : null;
    variants.push({ size, price, available: record["available"] !== false });
  }
  return variants;
}

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category_slug: string;
  description: string;
  processing: string | null;
  storage: string | null;
  alt_names: string[];
  variants: unknown;
  images: string[];
  featured: boolean;
  sort_order: number;
  status: string;
};

export function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    categorySlug: row.category_slug,
    description: row.description,
    processing: row.processing,
    storage: row.storage,
    altNames: row.alt_names,
    variants: parseVariants(row.variants),
    images: row.images,
    featured: row.featured,
    sortOrder: row.sort_order,
    status: row.status,
  };
}

type CategoryRow = { slug: string; name: string; blurb: string; sort_order: number; image_url: string | null };

export function mapCategory(row: CategoryRow): Category {
  return { slug: row.slug, name: row.name, blurb: row.blurb, sortOrder: row.sort_order, imageUrl: row.image_url };
}

/** Public catalog: active products only, even when an admin is signed in. */
async function fetchCatalog(): Promise<Catalog> {
  const [settings, categories, products] = await Promise.all([
    supabase.from("site_settings").select("data").eq("key", "main").maybeSingle(),
    supabase.from("categories").select("slug,name,blurb,sort_order,image_url").order("sort_order").order("slug"),
    supabase
      .from("products")
      .select("id,slug,name,category_slug,description,processing,storage,alt_names,variants,images,featured,sort_order,status")
      .eq("status", "active")
      .order("sort_order")
      .order("slug"),
  ]);
  if (categories.error) throw new Error(categories.error.message);
  if (products.error) throw new Error(products.error.message);
  return {
    settings: settings.error ? defaultSettings : mergeSettings(settings.data?.data),
    categories: categories.data.map(mapCategory),
    products: products.data.map(mapProduct),
  };
}

export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: fetchCatalog,
  staleTime: 60_000,
});

export function useCatalog(): Catalog {
  return useSuspenseQuery(catalogQuery).data;
}

export type PolicyOverride = { title: string; body: string; updatedAt: string } | null;

export const policyQuery = (slug: string) =>
  queryOptions({
    queryKey: ["policy", slug],
    queryFn: async (): Promise<PolicyOverride> => {
      const { data, error } = await supabase.from("policies").select("title,body,updated_at").eq("slug", slug).maybeSingle();
      if (error || !data) return null;
      return { title: data.title, body: data.body, updatedAt: data.updated_at };
    },
    staleTime: 60_000,
  });

/* ---------- pure helpers ---------- */

export function minPrice(product: Product): number | null {
  const prices = product.variants.map((v) => v.price).filter((p): p is number => p !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

export function variantPriceLabel(variant: Variant | undefined): string {
  return variant && variant.price !== null ? formatRupees(variant.price) : "Price on WhatsApp";
}

export function hasAnyPrice(products: Product[]): boolean {
  return products.some((product) => minPrice(product) !== null);
}

export function firstAvailableSize(product: Product): string {
  return (product.variants.find((v) => v.available) ?? product.variants[0])?.size ?? "";
}

export function isOrderable(product: Product): boolean {
  return product.variants.some((v) => v.available);
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Every word of the query must appear in the product's name, category, other names or pack sizes. */
export function searchProducts(products: Product[], categories: Category[], query: string): Product[] {
  const tokens = normalize(query).split(" ").filter(Boolean);
  if (tokens.length === 0) return [];
  const categoryName = new Map(categories.map((c) => [c.slug, c.name]));
  return products.filter((product) => {
    const haystack = normalize(
      [product.name, categoryName.get(product.categorySlug) ?? "", ...product.altNames, ...product.variants.map((v) => v.size)].join(" "),
    );
    const compact = haystack.replace(/ /g, "");
    return tokens.every((token) => haystack.includes(token) || compact.includes(token));
  });
}

export type SortKey = "featured" | "name-asc" | "name-desc" | "price-asc" | "price-desc";

export function sortProducts(products: Product[], sort: SortKey): Product[] {
  const list = [...products];
  const byPrice = (direction: 1 | -1) => (a: Product, b: Product) => {
    const pa = minPrice(a);
    const pb = minPrice(b);
    if (pa === null && pb === null) return a.sortOrder - b.sortOrder;
    if (pa === null) return 1; // unpriced products always go last
    if (pb === null) return -1;
    return (pa - pb) * direction;
  };
  switch (sort) {
    case "name-asc":
      return list.sort((a, b) => a.name.localeCompare(b.name));
    case "name-desc":
      return list.sort((a, b) => b.name.localeCompare(a.name));
    case "price-asc":
      return list.sort(byPrice(1));
    case "price-desc":
      return list.sort(byPrice(-1));
    default:
      return list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder);
  }
}

const sizeWeight = (size: string): number => {
  const match = /([\d.]+)\s*([a-z]+)/i.exec(size);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const amount = Number(match[1]);
  const unit = (match[2] ?? "").toLowerCase();
  const liquid = unit.startsWith("ml") || unit.startsWith("l");
  const big = unit.startsWith("kg") || unit.startsWith("l");
  return (liquid ? 1_000_000 : 0) + amount * (big ? 1000 : 1);
};

export function allPackSizes(products: Product[]): string[] {
  const sizes = new Set<string>();
  for (const product of products) for (const variant of product.variants) sizes.add(variant.size);
  return [...sizes].sort((a, b) => sizeWeight(a) - sizeWeight(b));
}

export type CartTotals = {
  itemCount: number;
  /** Sum of the lines that have a price. */
  pricedSubtotal: number;
  /** True only when every line has a price, so the subtotal is a real total. */
  allPriced: boolean;
  anyPriced: boolean;
};

export function cartTotals(lines: { quantity: number; price: number | null }[]): CartTotals {
  let itemCount = 0;
  let pricedSubtotal = 0;
  let pricedLines = 0;
  for (const line of lines) {
    itemCount += line.quantity;
    if (line.price !== null) {
      pricedSubtotal += line.price * line.quantity;
      pricedLines += 1;
    }
  }
  return { itemCount, pricedSubtotal, allPriced: lines.length > 0 && pricedLines === lines.length, anyPriced: pricedLines > 0 };
}
