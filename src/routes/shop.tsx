import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CatalogView, mergeCatalogSearch, type CatalogSearch } from "@/components/site/catalog-view";
import { pageHead } from "@/lib/seo";

const searchSchema = z.object({
  q: z.string().optional(),
  sort: z.string().optional(),
  size: z.string().optional(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: searchSchema,
  head: ({ matches }) =>
    pageHead({
      matches,
      title: "Shop All Products",
      description: "Browse residue-free grains, pulses and millets, Lakdi Ghana cold-pressed oils and natural jaggery. Choose pack sizes and order on WhatsApp.",
      path: "/shop",
    }),
  component: ShopPage,
});

function ShopPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const onSearchChange = (patch: CatalogSearch) => {
    void navigate({ to: ".", search: (previous) => mergeCatalogSearch(previous, patch), replace: true, resetScroll: false });
  };
  return <CatalogView categorySlug={null} search={search} onSearchChange={onSearchChange} />;
}
