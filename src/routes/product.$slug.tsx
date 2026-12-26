import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ShoppingBag, ZoomIn } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { toast } from "sonner";

import { Breadcrumbs } from "@/components/site/page-header";
import { ProductCard } from "@/components/site/product-card";
import { QuantitySelector } from "@/components/site/quantity-selector";
import { SmartImage } from "@/components/site/smart-image";
import { btn } from "@/components/site/styles";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useCart } from "@/lib/cart";
import { catalogQuery, firstAvailableSize, useCatalog, variantPriceLabel, type Product } from "@/lib/catalog";
import { productImages } from "@/lib/product-images";
import { pageHead } from "@/lib/seo";
import { WhatsAppAction } from "@/lib/use-whatsapp";
import { cn } from "@/lib/utils";
import { buildOrderMessage } from "@/lib/whatsapp";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQuery);
    const product = catalog.products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    const category = catalog.categories.find((c) => c.slug === product.categorySlug);
    return {
      name: product.name,
      description: product.description,
      category: category?.name ?? "",
      sizes: product.variants.map((v) => v.size),
      prices: product.variants.filter((v) => v.price !== null && v.available).map((v) => v.price as number),
    };
  },
  head: ({ matches, loaderData, params }) =>
    loaderData
      ? pageHead({
          matches,
          title: loaderData.name,
          description: `${loaderData.description} Available in ${loaderData.sizes.join(", ")}. Order on WhatsApp.`,
          path: `/product/${params.slug}`,
          type: "product",
          // Only facts we actually hold: no ratings, reviews or invented prices.
          jsonLd: ({ brandName, siteUrl }) => ({
            "@context": "https://schema.org",
            "@type": "Product",
            name: loaderData.name,
            description: loaderData.description,
            category: loaderData.category,
            brand: { "@type": "Brand", name: brandName },
            ...(siteUrl ? { url: `${siteUrl}/product/${params.slug}` } : {}),
            ...(loaderData.prices.length > 0
              ? {
                  offers: {
                    "@type": "AggregateOffer",
                    priceCurrency: "INR",
                    lowPrice: Math.min(...loaderData.prices),
                    highPrice: Math.max(...loaderData.prices),
                    offerCount: loaderData.prices.length,
                  },
                }
              : {}),
          }),
        })
      : pageHead({ matches, title: "Product", description: "Product details.", path: `/product/${params.slug}`, noindex: true }),
  component: ProductPage,
  notFoundComponent: ProductNotFound,
  errorComponent: ProductNotFound,
});

function ProductNotFound() {
  return (
    <div className="container-page py-28 text-center">
      <h1 className="text-5xl text-forest">Product not found</h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">This product is no longer listed or the link is incorrect.</p>
      <Link to="/shop" className={`${btn.primary} mt-8`}>
        View all products
      </Link>
    </div>
  );
}

function Gallery({ product }: { product: Product }) {
  const images = productImages(product);
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [lightbox, setLightbox] = useState(false);
  const current = images[index] ?? images[0] ?? "";

  useEffect(() => setIndex(0), [product.slug]);

  const onMove = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setOrigin(`${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`);
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => current && setLightbox(true)}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={onMove}
        disabled={!current}
        aria-label={`Enlarge picture of ${product.name}`}
        className="group/zoom relative block w-full cursor-zoom-in overflow-hidden rounded-t-[9rem] rounded-b-sm shadow-lift disabled:cursor-default lg:rounded-t-[14rem]"
      >
        <SmartImage
          key={current}
          src={current}
          alt={product.name}
          priority
          sizes="(min-width: 1024px) 45vw, 95vw"
          className="aspect-[4/5]"
          imgClassName={cn("duration-300 motion-reduce:!scale-100", zoomed && "lg:scale-[1.9]")}
          imgStyle={{ transformOrigin: origin }}
        />
        {current && (
          <span className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-ivory/90 text-forest shadow-soft" aria-hidden>
            <ZoomIn className="size-4" />
          </span>
        )}
      </button>

      {images.length > 1 && (
        <ul className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((image, i) => (
            <li key={image}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show picture ${i + 1} of ${images.length}`}
                aria-current={i === index}
                className={cn("block overflow-hidden rounded-sm border-2 transition-colors", i === index ? "border-amber" : "border-transparent hover:border-forest/30")}
              >
                <SmartImage src={image} alt="" className="size-20" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={lightbox} onOpenChange={setLightbox}>
        <DialogContent className="w-[calc(100vw-1.5rem)] max-w-3xl rounded-sm border-0 bg-ivory p-2">
          <DialogTitle className="sr-only">{product.name}</DialogTitle>
          <DialogDescription className="sr-only">Enlarged product picture</DialogDescription>
          <img src={current} alt={product.name} className="max-h-[85vh] w-full rounded-sm object-contain" />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProductPage() {
  const { slug } = Route.useParams();
  const { products, categories, settings } = useCatalog();
  const cart = useCart();
  const product = products.find((p) => p.slug === slug);
  const [size, setSize] = useState(() => (product ? firstAvailableSize(product) : ""));
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) setSize(firstAvailableSize(product));
    setQuantity(1);
    // Reset the selection when moving between products.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!product) return <ProductNotFound />;

  const category = categories.find((c) => c.slug === product.categorySlug);
  const variant = product.variants.find((v) => v.size === size);
  const related = products.filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id).slice(0, 4);
  const canOrder = Boolean(variant?.available);

  const addToCart = () => {
    if (!variant?.available) return;
    cart.add(product, variant.size, quantity);
    toast.success(`${product.name} added`, {
      description: `${variant.size} × ${quantity}`,
      action: { label: "View cart", onClick: () => cart.setDrawerOpen(true) },
    });
  };

  const orderMessage = buildOrderMessage([{ name: product.name, size: variant?.size ?? size, quantity, price: variant?.price ?? null }]);
  const specs: [string, string][] = [
    ["Category", category?.name ?? ""],
    ["Pack sizes", product.variants.map((v) => v.size).join(", ")],
  ].filter((row): row is [string, string] => Boolean(row[1]));

  return (
    <>
      <div className="container-page pb-16 pt-8 lg:pb-24 lg:pt-10">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Shop", to: "/shop" },
            ...(category ? [{ label: category.name, categorySlug: category.slug }] : []),
            { label: product.name },
          ]}
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
          <Gallery product={product} />

          <div className="min-w-0 lg:pt-6">
            {category && (
              <Link to="/category/$slug" params={{ slug: category.slug }} className="eyebrow text-olive transition-colors hover:text-amber">
                {category.name}
              </Link>
            )}
            <h1 className="mt-4 text-[2.4rem] text-forest sm:text-5xl lg:text-[3.4rem]">{product.name}</h1>
            <p className={cn("mt-6", variant?.price != null ? "font-display text-4xl text-forest" : "text-base font-semibold text-brown")}>{variantPriceLabel(variant)}</p>
            {variant?.price == null && <p className="mt-1 text-sm text-muted-foreground">Send an enquiry and we will share the current price for your pack size.</p>}

            <div className="mt-8">
              <p id="size-label" className="eyebrow text-forest">
                Pack size
              </p>
              <div role="radiogroup" aria-labelledby="size-label" className="mt-3 flex flex-wrap gap-2.5">
                {product.variants.map((v) => (
                  <button
                    key={v.size}
                    type="button"
                    role="radio"
                    aria-checked={v.size === size}
                    disabled={!v.available}
                    onClick={() => setSize(v.size)}
                    className={cn(
                      "h-12 min-w-20 rounded-sm border px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-40",
                      v.size === size ? "border-forest bg-forest text-cream" : "border-input bg-ivory text-forest hover:border-forest",
                    )}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
              {!canOrder && <p className="mt-3 text-sm text-destructive">This product is currently unavailable. You can still ask us about it on WhatsApp.</p>}
            </div>

            <div className="mt-8">
              <p className="eyebrow text-forest">Quantity</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <QuantitySelector value={quantity} onChange={setQuantity} label={product.name} />
                <button type="button" onClick={addToCart} disabled={!canOrder} className={cn(btn.primary, "min-w-0 flex-1 sm:flex-none sm:px-10")}>
                  <ShoppingBag /> Add to Cart
                </button>
              </div>
              <div className="mt-3">
                <WhatsAppAction message={orderMessage} className={cn(btn.whatsapp, "w-full sm:w-auto sm:px-10")} withNote>
                  Order on WhatsApp
                </WhatsAppAction>
              </div>
            </div>

            <Accordion type="multiple" defaultValue={["details"]} className="mt-10 border-t border-forest/15">
              <AccordionItem value="details" className="border-b border-forest/15">
                <AccordionTrigger className="py-5 font-display text-2xl font-medium text-forest hover:text-amber hover:no-underline">Product Details</AccordionTrigger>
                <AccordionContent className="pb-6 text-base leading-relaxed text-foreground/80">
                  {product.description && <p>{product.description}</p>}
                  <dl className="mt-5 divide-y divide-border/70 border-y border-border/70 text-sm">
                    {specs.map(([label, value]) => (
                      <div key={label} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4 py-3">
                        <dt className="font-semibold text-forest">{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="processing" className="border-b border-forest/15">
                <AccordionTrigger className="py-5 font-display text-2xl font-medium text-forest hover:text-amber hover:no-underline">Sourcing &amp; Processing</AccordionTrigger>
                <AccordionContent className="space-y-3 pb-6 text-base leading-relaxed text-foreground/80">
                  {product.processing && <p>{product.processing}</p>}
                  <p>We work with dedicated farmers who follow natural farming practices, and keep processing to a minimum. For more about this product, ask us on WhatsApp.</p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="storage" className="border-b border-forest/15">
                <AccordionTrigger className="py-5 font-display text-2xl font-medium text-forest hover:text-amber hover:no-underline">Storage Instructions</AccordionTrigger>
                <AccordionContent className="pb-6 text-base leading-relaxed text-foreground/80">
                  {product.storage ? <p>{product.storage}</p> : <p>Storage guidance for this product is shared with your order. If you have a question before ordering, ask us on WhatsApp.</p>}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="delivery" className="border-b border-forest/15">
                <AccordionTrigger className="py-5 font-display text-2xl font-medium text-forest hover:text-amber hover:no-underline">Delivery Information</AccordionTrigger>
                <AccordionContent className="pb-6 text-base leading-relaxed text-foreground/80">
                  <p>
                    Delivery availability and charges depend on your location and are confirmed on WhatsApp before your order is finalised. See our{" "}
                    <Link to="/shipping-policy" className="font-semibold text-forest underline decoration-gold underline-offset-4 hover:text-amber">
                      Shipping and Delivery Policy
                    </Link>
                    .
                  </p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="relative bg-cream py-16 lg:py-24">
          <div className="grain pointer-events-none absolute inset-0" aria-hidden />
          <div className="container-page relative">
            <p className="eyebrow text-olive">More from {category?.name ?? settings.brandName}</p>
            <h2 className="mt-4 text-4xl text-forest sm:text-5xl">Related products</h2>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-8 xl:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Phones: order bar that stays within reach, above the bottom navigation. */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-border bg-ivory/97 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-forest">
              {product.name} · {size}
            </p>
            <p className="truncate text-xs text-brown">{variantPriceLabel(variant)}</p>
          </div>
          <button type="button" onClick={addToCart} disabled={!canOrder} className={btn.small}>
            <ShoppingBag /> Add to cart
          </button>
        </div>
      </div>
      <div className="h-16 bg-forest lg:hidden" aria-hidden />
    </>
  );
}
