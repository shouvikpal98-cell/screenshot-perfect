import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { mapCategory, mapProduct, type Category, type Product } from "@/lib/catalog";

export type AdminData = {
  products: Product[];
  categories: Category[];
  /** Saved overrides only; empty means "use the built-in default". */
  settings: Record<string, string>;
  policies: Record<string, { title: string; body: string }>;
};

/** Everything the admin area edits, read as the signed-in admin (archived products included). */
export const adminQuery = queryOptions({
  queryKey: ["admin"],
  queryFn: async (): Promise<AdminData> => {
    const [products, categories, settings, policies] = await Promise.all([
      supabase
        .from("products")
        .select("id,slug,name,category_slug,description,processing,storage,alt_names,variants,images,featured,sort_order,status")
        .order("sort_order")
        .order("slug"),
      supabase.from("categories").select("slug,name,blurb,sort_order,image_url").order("sort_order").order("slug"),
      supabase.from("site_settings").select("data").eq("key", "main").maybeSingle(),
      supabase.from("policies").select("slug,title,body"),
    ]);
    const failure = products.error ?? categories.error ?? settings.error ?? policies.error;
    if (failure) throw new Error(failure.message);

    const saved: Record<string, string> = {};
    const raw = settings.data?.data;
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [key, value] of Object.entries(raw)) if (typeof value === "string") saved[key] = value;
    }
    return {
      products: (products.data ?? []).map(mapProduct),
      categories: (categories.data ?? []).map(mapCategory),
      settings: saved,
      policies: Object.fromEntries((policies.data ?? []).map((row) => [row.slug, { title: row.title, body: row.body }])),
    };
  },
});

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
