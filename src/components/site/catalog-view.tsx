import { Link } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader, type Crumb } from "@/components/site/page-header";
import { ProductCard } from "@/components/site/product-card";
import { btn } from "@/components/site/styles";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { allPackSizes, hasAnyPrice, searchProducts, sortProducts, useCatalog, type SortKey } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export type CatalogSearch = { q?: string | undefined; sort?: string | undefined; size?: string | undefined };

const SORTS: { value: SortKey; label: string; needsPrice?: boolean }[] = [
  { value: "featured", label: "Featured" },
  { value: "name-asc", label: "Name: A–Z" },
  { value: "name-desc", label: "Name: Z–A" },
  { value: "price-asc", label: "Price: Low to High", needsPrice: true },
  { value: "price-desc", label: "Price: High to Low", needsPrice: true },
];

type CatalogViewProps = {
  /** Category being browsed, or null for the whole shop. */
  categorySlug: string | null;
  search: CatalogSearch;
  onSearchChange: (patch: CatalogSearch) => void;
};

export function CatalogView({ categorySlug, search, onSearchChange }: CatalogViewProps) {
  const { products, categories } = useCatalog();
  const category = categories.find((c) => c.slug === categorySlug) ?? null;
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [text, setText] = useState(search.q ?? "");

  useEffect(() => setText(search.q ?? ""), [search.q]);

  const inCategory = useMemo(() => (categorySlug ? products.filter((p) => p.categorySlug === categorySlug) : products), [products, categorySlug]);
  const sizes = useMemo(() => allPackSizes(inCategory), [inCategory]);
  const priced = hasAnyPrice(inCategory);
  const requested = SORTS.find((s) => s.value === search.sort);
  const sort: SortKey = requested && (!requested.needsPrice || priced) ? requested.value : "featured";
  const size = search.size && sizes.includes(search.size) ? search.size : "";
  const query = (search.q ?? "").trim();

  const visible = useMemo(() => {
    let list = query ? searchProducts(inCategory, categories, query) : inCategory;
    if (size) list = list.filter((p) => p.variants.some((v) => v.size === size));
    return sortProducts(list, sort);
  }, [inCategory, categories, query, size, sort]);

  const crumbs: Crumb[] = category
    ? [{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, { label: category.name }]
    : [{ label: "Home", to: "/" }, { label: "Shop" }];
  const hasFilters = Boolean(query || size);
  const count = (slug: string) => products.filter((p) => p.categorySlug === slug).length;
  const rowLink = (selected: boolean) =>
    cn(
      "flex items-center justify-between gap-3 border-l-2 py-2 pl-4 text-sm transition-colors",
      selected ? "border-amber font-semibold text-forest" : "border-transparent text-foreground/70 hover:border-forest/30 hover:text-forest",
    );

  const filters = (
    <div className="space-y-9">
      <nav aria-label="Categories">
        <p className="eyebrow text-olive">Category</p>
        <ul className="mt-4">
          <li>
            <Link to="/shop" search={{}} className={rowLink(!category)} onClick={() => setFiltersOpen(false)}>
              All Products <span className="text-xs tabular-nums text-muted-foreground">{products.length}</span>
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link to="/category/$slug" params={{ slug: c.slug }} search={{}} className={rowLink(c.slug === categorySlug)} onClick={() => setFiltersOpen(false)}>
                {c.name} <span className="text-xs tabular-nums text-muted-foreground">{count(c.slug)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {sizes.length > 0 && (
        <div role="group" aria-label="Pack size">
          <p className="eyebrow text-olive">Pack Size</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {sizes.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={size === option}
                onClick={() => onSearchChange({ size: size === option ? "" : option })}
                className={cn(
                  "h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors",
                  size === option ? "border-forest bg-forest text-cream" : "border-input text-forest hover:border-forest",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <PageHeader
        crumbs={crumbs}
        eyebrow={category ? "Category" : "The complete collection"}
        title={category ? category.name : "Shop All Products"}
        text={category ? category.blurb : "Residue-free grains, pulses and millets, traditional cold-pressed oils and natural jaggery. Pick your pack sizes and send the whole order on WhatsApp."}
      />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14 lg:py-16">
        <aside className="hidden lg:block">
          <div className="sticky top-28">{filters}</div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <form
              role="search"
              className="relative min-w-0 flex-1"
              onSubmit={(event) => {
                event.preventDefault();
                onSearchChange({ q: text.trim() });
              }}
            >
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-olive" aria-hidden />
              <input
                type="search"
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  onSearchChange({ q: event.target.value.trim() });
                }}
                placeholder={category ? `Search in ${category.name}` : "Search products"}
                aria-label="Search products"
                className="h-12 w-full rounded-sm border border-input bg-ivory pl-11 pr-4 text-sm placeholder:text-muted-foreground/70 focus-visible:border-forest focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-olive/30"
              />
            </form>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 sm:flex">
              <Select value={sort} onValueChange={(value) => onSearchChange({ sort: value === "featured" ? "" : value })}>
                <SelectTrigger aria-label="Sort products" className="h-12 w-full rounded-sm border-input bg-ivory text-sm sm:w-52">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-sm">
                  {SORTS.map((option) => (
                    <SelectItem key={option.value} value={option.value} disabled={Boolean(option.needsPrice) && !priced}>
                      {option.label}
                      {option.needsPrice && !priced ? " (when prices are listed)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <button type="button" onClick={() => setFiltersOpen(true)} className={cn(btn.smallOutline, "h-12 lg:hidden")}>
                <SlidersHorizontal /> Filters{size ? " (1)" : ""}
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <p aria-live="polite">
              {visible.length} product{visible.length === 1 ? "" : "s"}
              {query ? ` for “${query}”` : ""}
            </p>
            {hasFilters && (
              <button type="button" onClick={() => onSearchChange({ q: "", size: "" })} className="inline-flex items-center gap-1 font-semibold text-forest underline decoration-gold underline-offset-4 hover:text-amber">
                <X className="size-3.5" /> Clear filters
              </button>
            )}
          </div>

          {visible.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-7 xl:grid-cols-4">
              {visible.map((product, index) => (
                <ProductCard key={product.id} product={product} priority={index < 4} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-sm border border-dashed border-input bg-cream px-6 py-16 text-center">
              <p className="font-display text-3xl text-forest">{inCategory.length === 0 ? "Arriving soon" : "No products match"}</p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                {inCategory.length === 0
                  ? "Products in this category are being prepared and will be listed here as soon as they are available."
                  : "Try a different name or pack size, or clear the filters to see everything."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {hasFilters && (
                  <button type="button" onClick={() => onSearchChange({ q: "", size: "" })} className={btn.small}>
                    Clear filters
                  </button>
                )}
                <Link to="/shop" search={{}} className={btn.smallOutline}>
                  View all products
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-xl bg-ivory px-6 pb-8">
          <SheetHeader className="text-left">
            <SheetTitle className="font-display text-3xl font-medium text-forest">Filters</SheetTitle>
            <SheetDescription className="sr-only">Filter products by category and pack size.</SheetDescription>
          </SheetHeader>
          <div className="mt-6">{filters}</div>
          <button type="button" onClick={() => setFiltersOpen(false)} className={cn(btn.primary, "mt-8 w-full")}>
            Show {visible.length} product{visible.length === 1 ? "" : "s"}
          </button>
        </SheetContent>
      </Sheet>
    </>
  );
}

/** Merges a filter change into the current search, dropping empty values so URLs stay clean. */
export function mergeCatalogSearch(previous: CatalogSearch, patch: CatalogSearch): CatalogSearch {
  const merged = { ...previous, ...patch };
  const next: CatalogSearch = {};
  if (merged.q) next.q = merged.q;
  if (merged.sort) next.sort = merged.sort;
  if (merged.size) next.size = merged.size;
  return next;
}
