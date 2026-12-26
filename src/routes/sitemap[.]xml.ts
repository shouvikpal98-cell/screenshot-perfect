import { createFileRoute } from "@tanstack/react-router";

const STATIC_PATHS = [
  "/",
  "/shop",
  "/categories",
  "/about",
  "/philosophy",
  "/contact",
  "/faq",
  "/privacy-policy",
  "/return-policy",
  "/refund-policy",
  "/shipping-policy",
  "/terms-and-conditions",
  "/terms-of-use",
];

const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Sitemap built from the live catalog, so new products and categories appear on their own. */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const [settings, categories, products] = await Promise.all([
          supabaseAdmin.from("site_settings").select("data").eq("key", "main").maybeSingle(),
          supabaseAdmin.from("categories").select("slug").order("sort_order"),
          supabaseAdmin.from("products").select("slug,updated_at").eq("status", "active").order("sort_order"),
        ]);
        const configured = (settings.data?.data as { siteUrl?: unknown } | null)?.siteUrl;
        const origin = (typeof configured === "string" && configured.trim() ? configured.trim() : new URL(request.url).origin).replace(/\/+$/, "");

        const entries: { path: string; lastmod?: string }[] = [
          ...STATIC_PATHS.map((path) => ({ path })),
          ...(categories.data ?? []).map((c) => ({ path: `/category/${c.slug}` })),
          ...(products.data ?? []).map((p) => ({ path: `/product/${p.slug}`, lastmod: p.updated_at.slice(0, 10) })),
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
          .map((entry) => `  <url><loc>${escapeXml(origin + entry.path)}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ""}</url>`)
          .join("\n")}\n</urlset>\n`;
        return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});
