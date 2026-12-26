import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { SmartImage } from "@/components/site/smart-image";
import { useSiteUi } from "@/components/site/ui-context";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { searchProducts, useCatalog } from "@/lib/catalog";
import { productImage } from "@/lib/product-images";

const SUGGESTIONS = ["Mung", "Tur", "Chana", "Groundnut", "Jowar", "Bajra", "Jaggery", "Lakdi Ghana"];

export function SearchDialog() {
  const { searchOpen, setSearchOpen } = useSiteUi();
  const { products, categories } = useCatalog();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!searchOpen) setQuery("");
  }, [searchOpen]);

  const results = useMemo(() => searchProducts(products, categories, query), [products, categories, query]);
  const trimmed = query.trim();
  const close = () => setSearchOpen(false);

  return (
    <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
      <DialogContent className="top-[6%] flex max-h-[86vh] w-[calc(100vw-1.5rem)] max-w-2xl translate-y-0 flex-col gap-0 overflow-hidden rounded-sm border-border bg-ivory p-0">
        <DialogTitle className="sr-only">Search products</DialogTitle>
        <DialogDescription className="sr-only">Search by product name, category, other names or pack size.</DialogDescription>
        <form
          role="search"
          className="flex items-center gap-3 border-b border-border px-5 pr-14"
          onSubmit={(event) => {
            event.preventDefault();
            if (!trimmed) return;
            close();
            void navigate({ to: "/shop", search: { q: trimmed } });
          }}
        >
          <Search className="size-5 shrink-0 text-olive" aria-hidden />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search mung, toor, jaggery, lakdi ghana…"
            aria-label="Search products"
            className="h-16 min-w-0 flex-1 bg-transparent font-display text-2xl text-forest placeholder:text-muted-foreground/60 focus:outline-hidden [&::-webkit-search-cancel-button]:hidden"
          />
        </form>

        <div className="overflow-y-auto px-5 py-5">
          {!trimmed ? (
            <div>
              <p className="eyebrow text-olive">Popular searches</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((term) => (
                  <button key={term} type="button" onClick={() => setQuery(term)} className="h-9 rounded-full border border-input px-4 text-sm font-medium text-forest transition-colors hover:border-forest hover:bg-sand">
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-2xl text-forest">Nothing found for “{trimmed}”</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">Try another name, such as moong, toor, peanut or gur, or browse the full collection.</p>
              <Link to="/shop" onClick={close} className="mt-5 inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-forest hover:text-amber">
                Browse all products <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <>
              <p className="eyebrow text-olive" aria-live="polite">
                {results.length} product{results.length === 1 ? "" : "s"} found
              </p>
              <ul className="mt-3 divide-y divide-border/70">
                {results.map((product) => (
                  <li key={product.id}>
                    <Link to="/product/$slug" params={{ slug: product.slug }} onClick={close} className="group/result flex items-center gap-4 py-3">
                      <SmartImage src={productImage(product)} alt="" className="size-16 shrink-0 rounded-sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-xl leading-tight text-forest transition-colors group-hover/result:text-amber">{product.name}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">{product.variants.map((v) => v.size).join(" · ")}</span>
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-olive transition-transform group-hover/result:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
