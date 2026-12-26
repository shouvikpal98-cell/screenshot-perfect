import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { QuantitySelector } from "@/components/site/quantity-selector";
import { SmartImage } from "@/components/site/smart-image";
import { useCart } from "@/lib/cart";
import { firstAvailableSize, isOrderable, useCatalog, variantPriceLabel, type Product } from "@/lib/catalog";
import { productImage } from "@/lib/product-images";
import { cn } from "@/lib/utils";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { categories } = useCatalog();
  const cart = useCart();
  const [size, setSize] = useState(() => firstAvailableSize(product));
  const [quantity, setQuantity] = useState(1);
  const variant = product.variants.find((v) => v.size === size);
  const category = categories.find((c) => c.slug === product.categorySlug);
  const orderable = isOrderable(product);

  const addToCart = () => {
    if (!variant?.available) return;
    cart.add(product, variant.size, quantity);
    toast.success(`${product.name} added`, {
      description: `${variant.size} × ${quantity}`,
      action: { label: "View cart", onClick: () => cart.setDrawerOpen(true) },
    });
    setQuantity(1);
  };

  return (
    <article className="group/card @container flex h-full flex-col">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="relative block overflow-hidden rounded-t-[5rem] rounded-b-sm shadow-soft transition-[box-shadow,transform] duration-500 group-hover/card:-translate-y-1 group-hover/card:shadow-lift"
        aria-label={`View details for ${product.name}`}
      >
        <SmartImage
          src={productImage(product)}
          alt={product.name}
          priority={priority}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw"
          className="aspect-[4/5]"
          imgClassName="group-hover/card:scale-[1.05]"
        />
        {!orderable && <span className="eyebrow absolute bottom-3 left-3 bg-ivory/95 px-2.5 py-1.5 text-[0.58rem] text-brown">Currently unavailable</span>}
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        <p className="eyebrow text-[0.6rem] text-olive">{category?.name ?? "Farm essentials"}</p>
        <h3 className="mt-1.5 text-[1.25rem] leading-[1.15] text-forest sm:text-[1.45rem]">
          <Link to="/product/$slug" params={{ slug: product.slug }} className="transition-colors hover:text-amber">
            {product.name}
          </Link>
        </h3>

        <div role="radiogroup" aria-label={`Pack size for ${product.name}`} className="mt-3 flex flex-wrap gap-1.5">
          {product.variants.map((v) => (
            <button
              key={v.size}
              type="button"
              role="radio"
              aria-checked={v.size === size}
              disabled={!v.available}
              onClick={() => setSize(v.size)}
              className={cn(
                "h-8 rounded-full border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-40",
                v.size === size ? "border-forest bg-forest text-cream" : "border-input text-forest hover:border-forest",
              )}
            >
              {v.size}
            </button>
          ))}
        </div>

        <p className={cn("mt-3 text-sm", variant?.price != null ? "font-display text-2xl text-forest" : "font-medium text-brown")}>
          {variantPriceLabel(variant)}
        </p>

        <div className="mt-auto flex flex-col gap-2 pt-4 @[17rem]:flex-row @[17rem]:items-center">
          <QuantitySelector value={quantity} onChange={setQuantity} label={product.name} size="sm" className="justify-between self-start @max-[17rem]:w-full" />
          <button
            type="button"
            onClick={addToCart}
            disabled={!variant?.available}
            className="inline-flex h-[2.375rem] min-w-0 shrink-0 items-center @[17rem]:flex-1 justify-center gap-2 rounded-sm bg-forest px-3 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-cream transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="size-3.5 shrink-0" />
            <span className="truncate">Add to cart</span>
          </button>
        </div>
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="mt-3 inline-flex items-center gap-1 self-start text-[0.65rem] font-bold uppercase tracking-[0.16em] text-brown transition-colors hover:text-amber"
        >
          View details <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}
