import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUp, BookOpen, Home, LayoutGrid, Mail, Search, ShoppingBag, Store } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { WhatsAppIcon } from "@/components/site/icons";
import { useSiteUi } from "@/components/site/ui-context";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCart } from "@/lib/cart";
import { useWhatsapp, WHATSAPP_DISABLED_NOTE } from "@/lib/use-whatsapp";
import { cn } from "@/lib/utils";
import { buildEnquiryMessage } from "@/lib/whatsapp";

/** Shared WhatsApp choices: send the cart as an order, or start a general enquiry. */
function WhatsAppChoices({ onChoose }: { onChoose: () => void }) {
  const cart = useCart();
  const whatsapp = useWhatsapp();
  const enquiry = whatsapp.link(buildEnquiryMessage(whatsapp.brandName));
  const hasItems = cart.ready && cart.count > 0;
  const item = "flex w-full items-center gap-3 rounded-sm px-3 py-3 text-left text-sm font-medium text-forest transition-colors hover:bg-sand";

  if (!enquiry) {
    return (
      <div className="p-2">
        <p className="font-display text-xl text-forest">WhatsApp is coming soon</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{WHATSAPP_DISABLED_NOTE}</p>
        {hasItems && (
          <Link to="/order-review" onClick={onChoose} className="mt-3 inline-block text-[0.7rem] font-bold uppercase tracking-[0.16em] text-forest underline decoration-gold underline-offset-4">
            Review my cart
          </Link>
        )}
      </div>
    );
  }
  return (
    <div>
      {hasItems && (
        <Link to="/order-review" onClick={onChoose} className={item}>
          <ShoppingBag className="size-4 shrink-0 text-olive" />
          <span>
            Send my cart as an order
            <span className="block text-xs font-normal text-muted-foreground">
              {cart.count} item{cart.count === 1 ? "" : "s"} · review before sending
            </span>
          </span>
        </Link>
      )}
      <a href={enquiry} target="_blank" rel="noopener noreferrer" onClick={onChoose} className={item}>
        <WhatsAppIcon className="size-4 shrink-0 text-whatsapp" />
        <span>
          Ask a question
          <span className="block text-xs font-normal text-muted-foreground">Opens a WhatsApp chat</span>
        </span>
      </a>
    </div>
  );
}

function useScrolledPast(threshold: number) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return past;
}

/** Desktop and tablet: floating WhatsApp button, bottom right. Phones use the bottom bar instead. */
export function FloatingWhatsApp() {
  const cart = useCart();
  const whatsapp = useWhatsapp();
  const [open, setOpen] = useState(false);
  const enquiry = whatsapp.link(buildEnquiryMessage(whatsapp.brandName));
  const direct = enquiry && !(cart.ready && cart.count > 0);
  const shape =
    "group/wa flex size-14 items-center justify-center rounded-full bg-whatsapp text-ivory shadow-lift transition-transform duration-300 hover:scale-105 focus-visible:scale-105";
  const tooltip = (
    <span className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-sm bg-forest-deep px-3 py-1.5 text-xs font-semibold text-cream opacity-0 transition-opacity duration-200 group-hover/wa:opacity-100 group-focus-visible/wa:opacity-100">
      Chat on WhatsApp
    </span>
  );

  return (
    <div className="rise-in fixed bottom-6 right-6 z-30 hidden lg:block" style={{ "--delay": "900ms" } as React.CSSProperties}>
      {direct ? (
        <a href={enquiry} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className={cn(shape, "relative")}>
          <WhatsAppIcon className="size-7" />
          {tooltip}
        </a>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button type="button" aria-label="Chat on WhatsApp" className={cn(shape, "relative")}>
              <WhatsAppIcon className="size-7" />
              {!open && tooltip}
            </button>
          </PopoverTrigger>
          <PopoverContent side="top" align="end" sideOffset={12} className="w-72 rounded-sm border-border bg-ivory p-2">
            <WhatsAppChoices onChoose={() => setOpen(false)} />
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

export function ScrollToTop() {
  const visible = useScrolledPast(700);
  const { pathname } = useLocation();
  // Product pages have a sticky order bar above the bottom bar on phones.
  const mobileOffset = pathname.startsWith("/product/") ? "bottom-[9.75rem]" : "bottom-[calc(var(--mobile-bar,0px)+1rem)]";
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll to top"
      tabIndex={visible ? 0 : -1}
      className={cn(
        "fixed right-4 z-30 flex size-11 items-center justify-center rounded-full border border-forest/20 bg-ivory text-forest shadow-soft transition-[opacity,transform] duration-300 hover:bg-forest hover:text-cream",
        mobileOffset,
        "lg:bottom-[5.75rem] lg:right-[1.875rem]",
        visible ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <ArrowUp className="size-4" />
    </button>
  );
}

/** Desktop: slim vertical shortcut rail on the left edge. */
export function QuickRail() {
  const cart = useCart();
  const visible = useScrolledPast(500);
  const item =
    "group/rail relative flex size-11 items-center justify-center text-forest transition-colors hover:bg-forest hover:text-cream focus-visible:bg-forest focus-visible:text-cream";
  const tip = (label: string) => (
    <span className="pointer-events-none absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-sm bg-forest-deep px-3 py-1.5 text-xs font-semibold text-cream opacity-0 transition-opacity group-hover/rail:opacity-100 group-focus-visible/rail:opacity-100">
      {label}
    </span>
  );
  const links: { to: string; hash?: string; label: string; icon: ReactNode }[] = [
    { to: "/", label: "Home", icon: <Home className="size-4" /> },
    { to: "/categories", label: "Categories", icon: <LayoutGrid className="size-4" /> },
    { to: "/shop", label: "Products", icon: <Store className="size-4" /> },
    { to: "/about", label: "Our Story", icon: <BookOpen className="size-4" /> },
  ];
  return (
    <nav
      aria-label="Quick navigation"
      className={cn(
        "fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col divide-y divide-border overflow-visible rounded-sm border border-border bg-ivory/95 shadow-soft backdrop-blur-sm transition-[opacity,translate] duration-500 2xl:flex",
        visible ? "opacity-100" : "pointer-events-none -translate-x-3 opacity-0",
      )}
    >
      {links.map((entry) => (
        <Link key={entry.label} to={entry.to} aria-label={entry.label} className={item} tabIndex={visible ? 0 : -1}>
          {entry.icon}
          {tip(entry.label)}
        </Link>
      ))}
      <button type="button" aria-label="Cart" className={item} onClick={() => cart.setDrawerOpen(true)} tabIndex={visible ? 0 : -1}>
        <ShoppingBag className="size-4" />
        {tip("Cart")}
      </button>
      <Link to="/contact" aria-label="Contact" className={item} tabIndex={visible ? 0 : -1}>
        <Mail className="size-4" />
        {tip("Contact")}
      </Link>
    </nav>
  );
}

/** Phones and small tablets: thumb-friendly bottom bar. */
export function MobileBottomNav() {
  const cart = useCart();
  const { setSearchOpen } = useSiteUi();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const item = "relative flex h-full flex-1 flex-col items-center justify-center gap-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-forest/75";
  const active = "text-forest after:absolute after:inset-x-5 after:top-0 after:h-0.5 after:bg-amber";
  const showCount = cart.ready && cart.count > 0;

  return (
    <nav aria-label="Quick actions" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-ivory/97 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <div className="flex h-16 items-stretch">
        <Link to="/" className={cn(item, pathname === "/" && active)}>
          <Home className="size-5" /> Home
        </Link>
        <Link to="/shop" className={cn(item, (pathname.startsWith("/shop") || pathname.startsWith("/category") || pathname.startsWith("/product")) && active)}>
          <Store className="size-5" /> Shop
        </Link>
        <button type="button" className={item} onClick={() => setSearchOpen(true)}>
          <Search className="size-5" /> Search
        </button>
        <button type="button" className={cn(item, pathname === "/cart" && active)} onClick={() => cart.setDrawerOpen(true)} aria-label={showCount ? `Cart, ${cart.count} items` : "Cart"}>
          <span className="relative">
            <ShoppingBag className="size-5" />
            {showCount && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber px-1 text-[0.58rem] font-bold text-ivory">{cart.count}</span>
            )}
          </span>
          Cart
        </button>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button type="button" className={cn(item, "text-whatsapp")}>
              <WhatsAppIcon className="size-5" /> WhatsApp
            </button>
          </PopoverTrigger>
          <PopoverContent side="top" align="end" sideOffset={10} className="w-[min(18rem,calc(100vw-1.5rem))] rounded-sm border-border bg-ivory p-2">
            <WhatsAppChoices onChoose={() => setOpen(false)} />
          </PopoverContent>
        </Popover>
      </div>
    </nav>
  );
}
