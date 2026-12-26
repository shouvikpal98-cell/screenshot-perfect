import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Menu, Search, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { BrandLogo } from "@/components/site/brand-logo";
import { WhatsAppIcon } from "@/components/site/icons";
import { SmartImage } from "@/components/site/smart-image";
import { useSiteUi } from "@/components/site/ui-context";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { categoryImage } from "@/lib/product-images";
import { useWhatsapp, WhatsAppAction } from "@/lib/use-whatsapp";
import { cn } from "@/lib/utils";
import { buildEnquiryMessage } from "@/lib/whatsapp";

const navLink =
  "relative py-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-forest transition-colors hover:text-amber data-[status=active]:text-amber";

export function AnnouncementBar() {
  const { settings } = useCatalog();
  if (!settings.announcement) return null;
  return (
    <div className="bg-forest-deep text-cream">
      <p className="container-page py-2 text-center text-[0.62rem] font-semibold uppercase leading-relaxed tracking-[0.2em] sm:text-[0.66rem]">
        {settings.announcement}
      </p>
    </div>
  );
}

export function Header() {
  const { categories, products, settings } = useCatalog();
  const cart = useCart();
  const { setSearchOpen } = useSiteUi();
  const whatsapp = useWhatsapp();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMegaOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [megaOpen]);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const closeMegaSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 140);
  };

  const countFor = (slug: string) => products.filter((p) => p.categorySlug === slug).length;
  const showCount = cart.ready && cart.count > 0;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-500",
        scrolled || megaOpen ? "border-border bg-ivory/95 shadow-soft backdrop-blur-md" : "border-transparent bg-ivory",
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[4.75rem]">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setMobileOpen(true)} className="-ml-2 flex size-11 items-center justify-center text-forest lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <Link to="/" aria-label={`${settings.brandName} home`} className="shrink-0">
            <BrandLogo />
          </Link>
        </div>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex xl:gap-9">
          <Link to="/" className={navLink} activeOptions={{ exact: true }}>
            Home
          </Link>
          <div
            ref={megaRef}
            onMouseEnter={openMega}
            onMouseLeave={closeMegaSoon}
            onBlur={(event) => {
              if (!megaRef.current?.contains(event.relatedTarget as Node | null)) setMegaOpen(false);
            }}
          >
            <button
              type="button"
              className={cn(navLink, "inline-flex items-center gap-1", pathname.startsWith("/shop") && "text-amber")}
              aria-expanded={megaOpen}
              aria-controls="shop-mega-menu"
              onClick={() => setMegaOpen((open) => !open)}
            >
              Shop <ChevronDown className={cn("size-3.5 transition-transform duration-300", megaOpen && "rotate-180")} />
            </button>
            <div
              id="shop-mega-menu"
              hidden={!megaOpen}
              className="absolute inset-x-0 top-full border-y border-border bg-ivory shadow-lift animate-in fade-in slide-in-from-top-1 duration-300"
            >
              <div className="container-page grid grid-cols-[minmax(0,1fr)_17rem] gap-10 py-9">
                <div>
                  <p className="eyebrow text-olive">Shop by category</p>
                  <ul className="mt-5 grid grid-cols-3 gap-x-6 gap-y-5">
                    {categories.map((category) => (
                      <li key={category.slug}>
                        <Link to="/category/$slug" params={{ slug: category.slug }} className="group/mega flex items-center gap-4">
                          <SmartImage src={categoryImage(category)} alt="" className="size-16 shrink-0 rounded-full" imgClassName="group-hover/mega:scale-110" />
                          <span className="min-w-0">
                            <span className="block font-display text-xl leading-tight text-forest transition-colors group-hover/mega:text-amber">{category.name}</span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {countFor(category.slug) === 0 ? "Arriving soon" : `${countFor(category.slug)} product${countFor(category.slug) === 1 ? "" : "s"}`}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col justify-between border-l border-border pl-10">
                  <div>
                    <p className="font-display text-2xl leading-tight text-forest">The complete collection</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {products.length} farm-sourced staples, each available in the pack sizes you need.
                    </p>
                  </div>
                  <Link to="/shop" className="mt-6 inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-forest hover:text-amber">
                    Shop all products <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <Link to="/categories" className={navLink}>
            Categories
          </Link>
          <Link to="/about" className={navLink}>
            Our Story
          </Link>
          <Link to="/philosophy" className={navLink}>
            Our Philosophy
          </Link>
          <Link to="/contact" className={navLink}>
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <button type="button" onClick={() => setSearchOpen(true)} className="flex size-11 items-center justify-center text-forest transition-colors hover:text-amber" aria-label="Search products">
            <Search className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => cart.setDrawerOpen(true)}
            className="relative flex size-11 items-center justify-center text-forest transition-colors hover:text-amber"
            aria-label={showCount ? `Open cart, ${cart.count} item${cart.count === 1 ? "" : "s"}` : "Open cart"}
          >
            <ShoppingBag className="size-5" />
            {showCount && (
              <span className="absolute right-1 top-1 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-amber px-1 text-[0.62rem] font-bold text-ivory">
                {cart.count}
              </span>
            )}
          </button>
          {whatsapp.enabled ? (
            <WhatsAppAction
              message={buildEnquiryMessage(settings.brandName)}
              className="ml-2 hidden h-10 items-center gap-2 rounded-sm bg-forest px-4 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-forest-deep md:inline-flex [&_svg]:size-4"
            >
              Enquire
            </WhatsAppAction>
          ) : (
            <Link
              to="/contact"
              className="ml-2 hidden h-10 items-center gap-2 rounded-sm bg-forest px-4 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-forest-deep md:inline-flex"
            >
              <WhatsAppIcon className="size-4" /> Enquire
            </Link>
          )}
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="flex w-[88vw] max-w-sm flex-col gap-0 overflow-y-auto bg-ivory p-0">
          <SheetHeader className="border-b border-border px-6 py-5 text-left">
            <SheetTitle asChild>
              <div>
                <BrandLogo />
              </div>
            </SheetTitle>
            <SheetDescription className="sr-only">Site navigation</SheetDescription>
          </SheetHeader>
          <nav aria-label="Mobile" className="flex flex-col px-6 py-4">
            {[
              { to: "/", label: "Home" },
              { to: "/shop", label: "Shop all products" },
              { to: "/categories", label: "Categories" },
              { to: "/about", label: "Our Story" },
              { to: "/philosophy", label: "Our Philosophy" },
              { to: "/faq", label: "Questions" },
              { to: "/contact", label: "Contact" },
            ].map((item) => (
              <Link key={item.to} to={item.to} className="border-b border-border/70 py-3.5 font-display text-2xl text-forest">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="px-6 pb-8">
            <p className="eyebrow mt-2 text-olive">Categories</p>
            <ul className="mt-3 grid grid-cols-2 gap-3">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link to="/category/$slug" params={{ slug: category.slug }} className="flex items-center gap-2.5 text-sm font-medium text-forest">
                    <SmartImage src={categoryImage(category)} alt="" className="size-10 shrink-0 rounded-full" />
                    <span className="min-w-0 leading-tight">{category.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
