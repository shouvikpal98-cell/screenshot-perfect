import { Link } from "@tanstack/react-router";
import { ShoppingBag, Trash2 } from "lucide-react";

import { QuantitySelector } from "@/components/site/quantity-selector";
import { SmartImage } from "@/components/site/smart-image";
import { btn } from "@/components/site/styles";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart, useCartLines, type CartLine } from "@/lib/cart";
import type { CartTotals } from "@/lib/catalog";
import { WhatsAppAction } from "@/lib/use-whatsapp";
import { cn } from "@/lib/utils";
import { buildOrderMessage, formatRupees } from "@/lib/whatsapp";

export const PRICING_NOTE = "Final pricing and delivery charges will be confirmed on WhatsApp.";

export function linesToOrder(lines: CartLine[]) {
  return lines.map((line) => ({ name: line.name, size: line.size, quantity: line.quantity, price: line.price }));
}

export function CartLineRow({ line, compact = false }: { line: CartLine; compact?: boolean }) {
  const cart = useCart();
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 py-5">
      <Link to="/product/$slug" params={{ slug: line.slug }} onClick={() => cart.setDrawerOpen(false)} aria-label={line.name}>
        <SmartImage src={line.image} alt="" className={cn("rounded-sm", compact ? "size-20" : "size-24 sm:size-28")} />
      </Link>
      <div className="min-w-0">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <p className="font-display text-xl leading-tight text-forest">{line.name}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-olive">Pack size: {line.size}</p>
          </div>
          <button
            type="button"
            onClick={() => cart.remove(line.slug, line.size)}
            className="-mr-2 -mt-1 flex size-9 shrink-0 items-center justify-center text-brown/70 transition-colors hover:text-destructive"
            aria-label={`Remove ${line.name}, ${line.size}`}
          >
            <Trash2 className="size-4" />
          </button>
        </div>
        {!line.stillOffered && <p className="mt-1.5 text-xs text-destructive">This pack size is currently unavailable. Availability will be confirmed on WhatsApp.</p>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <QuantitySelector value={line.quantity} onChange={(quantity) => cart.setQuantity(line.slug, line.size, quantity)} label={`${line.name}, ${line.size}`} size="sm" />
          <p className={cn("text-right", line.price !== null ? "font-display text-xl text-forest" : "text-xs font-medium text-brown")}>
            {line.price !== null ? formatRupees(line.price * line.quantity) : "Price on WhatsApp"}
          </p>
        </div>
      </div>
    </li>
  );
}

/** Totals block: never shows ₹0 or a partial sum dressed up as a total. */
export function CartSummary({ totals }: { totals: CartTotals }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-muted-foreground">Total items</dt>
        <dd className="font-semibold tabular-nums text-forest">{totals.itemCount}</dd>
      </div>
      {totals.allPriced ? (
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="font-display text-2xl text-forest">{formatRupees(totals.pricedSubtotal)}</dd>
        </div>
      ) : totals.anyPriced ? (
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal of priced items</dt>
          <dd className="font-display text-xl text-forest">{formatRupees(totals.pricedSubtotal)} + price on WhatsApp</dd>
        </div>
      ) : (
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">Total</dt>
          <dd className="font-medium text-brown">Price on WhatsApp</dd>
        </div>
      )}
      <p className="pt-1 text-xs leading-relaxed text-muted-foreground">{PRICING_NOTE}</p>
    </dl>
  );
}

export function CartDrawer() {
  const cart = useCart();
  const { lines, totals } = useCartLines();
  const close = () => cart.setDrawerOpen(false);

  return (
    <Sheet open={cart.drawerOpen} onOpenChange={cart.setDrawerOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 bg-ivory p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-6 py-5 text-left">
          <SheetTitle className="font-display text-3xl font-medium text-forest">Your cart</SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            {lines.length === 0 ? "No products added yet." : `${totals.itemCount} item${totals.itemCount === 1 ? "" : "s"} ready to review.`}
          </SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ShoppingBag className="size-10 text-olive" strokeWidth={1.2} aria-hidden />
            <p className="mt-4 font-display text-2xl text-forest">Your cart is empty</p>
            <p className="mt-2 text-sm text-muted-foreground">Add grains, pulses, oils or jaggery and send the whole order in one WhatsApp message.</p>
            <Link to="/shop" onClick={close} className={cn(btn.primary, "mt-6")}>
              Explore products
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border/70 overflow-y-auto px-6">
              {lines.map((line) => (
                <CartLineRow key={line.key} line={line} compact />
              ))}
            </ul>
            <div className="border-t border-border bg-cream px-6 pb-6 pt-5">
              <CartSummary totals={totals} />
              <div className="mt-5 grid gap-2.5">
                <WhatsAppAction message={buildOrderMessage(linesToOrder(lines))} className={cn(btn.whatsapp, "w-full")} withNote>
                  Order via WhatsApp
                </WhatsAppAction>
                <Link to="/order-review" onClick={close} className={cn(btn.primary, "w-full")}>
                  Review order
                </Link>
                <button type="button" onClick={close} className={cn(btn.outline, "w-full")}>
                  Continue shopping
                </button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
