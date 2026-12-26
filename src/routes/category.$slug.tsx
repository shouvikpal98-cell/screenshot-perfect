import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { CatalogView, mergeCatalogSearch, type CatalogSearch } from "@/components/site/catalog-view";
import { btn } from "@/components/site/styles";
import { catalogQuery } from "@/lib/catalog";
import { pageHead } from "@/lib/seo";

const searchSchema = z.object({
  q: z.string().optional(),
  sort: z.string().optional(),
  size: z.string().optional(),
});

export const Route = createFileRoute("/category/$slug")({
  validateSearch: searchSchema,
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQuery);
    const category = catalog.categories.find((c) => c.slug === params.slug);
    if (!category) throw notFound();
    return { name: category.name, blurb: category.blurb };
  },
  head: ({ matches, loaderData, params }) =>
    loaderData
      ? pageHead({ matches, title: loaderData.name, description: `${loaderData.blurb} Choose pack sizes and order on WhatsApp.`, path: `/category/${params.slug}` })
      : pageHead({ matches, title: "Category", description: "Product category.", path: `/category/${params.slug}`, noindex: true }),
  component: CategoryPage,
  notFoundComponent: CategoryNotFound,
  errorComponent: CategoryNotFound,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const onSearchChange = (patch: CatalogSearch) => {
    void navigate({ to: ".", search: (previous) => mergeCatalogSearch(previous, patch), replace: true, resetScroll: false });
  };
  return <CatalogView categorySlug={slug} search={search} onSearchChange={onSearchChange} />;
}

function CategoryNotFound() {
  return (
    <div className="container-page py-28 text-center">
      <h1 className="text-5xl text-forest">Category not found</h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">This category does not exist or has been renamed.</p>
      <Link to="/shop" className={`${btn.primary} mt-8`}>
        View all products
      </Link>
    </div>
  );
}
