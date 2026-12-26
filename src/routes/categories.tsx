import { createFileRoute } from "@tanstack/react-router";

import { CategoryGrid, WhatsAppCta } from "@/components/home/sections";
import { PageHeader } from "@/components/site/page-header";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/categories")({
  head: ({ matches }) =>
    pageHead({
      matches,
      title: "Product Categories",
      description: "Pulses and dals, whole legumes, grains and millets, cold-pressed oils, natural jaggery, and flours and staples.",
      path: "/categories",
    }),
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", to: "/" }, { label: "Categories" }]}
        eyebrow="Shop by category"
        title="Explore Our Farm Essentials"
        text="From wholesome grains to traditionally pressed oils, explore our collection of everyday staples."
      />
      <div className="container-page py-12 lg:py-20">
        <CategoryGrid />
      </div>
      <WhatsAppCta />
    </>
  );
}
