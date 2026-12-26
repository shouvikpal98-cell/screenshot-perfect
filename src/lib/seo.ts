import { defaultSettings } from "@/config/brand";

type MatchLike = { loaderData?: unknown };

function rootSettings(matches: ReadonlyArray<MatchLike>): { brandName: string; siteUrl: string } {
  const data = matches[0]?.loaderData as { settings?: { brandName?: string; siteUrl?: string } } | undefined;
  return {
    brandName: data?.settings?.brandName || defaultSettings.brandName,
    siteUrl: (data?.settings?.siteUrl || "").replace(/\/+$/, ""),
  };
}

type PageHeadInput = {
  matches: ReadonlyArray<MatchLike>;
  /** Page title without the brand; the brand is appended. */
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "product";
  noindex?: boolean;
  jsonLd?: (context: { brandName: string; siteUrl: string }) => Record<string, unknown> | null;
};

/** Title, description, Open Graph and (once the website address is configured) canonical tags. */
export function pageHead({ matches, title, description, path, type = "website", noindex = false, jsonLd }: PageHeadInput) {
  const context = rootSettings(matches);
  const fullTitle = `${title} | ${context.brandName}`;
  const url = context.siteUrl ? `${context.siteUrl}${path}` : "";
  const structured = jsonLd?.(context) ?? null;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { name: "twitter:card", content: "summary_large_image" },
      ...(url ? [{ property: "og:url", content: url }] : []),
      ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
    ],
    links: url ? [{ rel: "canonical", href: url }] : [],
    scripts: structured ? [{ type: "application/ld+json", children: JSON.stringify(structured) }] : [],
  };
}
