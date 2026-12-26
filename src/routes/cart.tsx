import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag } from "lucide-react";

import { CartLineRow, CartSummary, linesToOrder } from "@/components/site/cart-drawer";
import { PageHeader } from "@/components/site/page-header";
import { btn } from "@/components/site/styles";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useCart, useCartLines } from "@/lib/cart";
import { pageHead } from "@/lib/seo";
import { WhatsAppAction } from "@/lib/use-whatsapp";
import { cn } from "@/lib/utils";
import { buildOrderMessage } from "@/lib/whatsapp";

export const Route = createFileRoute("/cart")({
  head: ({ matches }) => pageHead({ matches, title: "Shopping Cart", description: "Review the products in your cart before sending your order on WhatsApp.", path: "/cart", noindex: true }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const { lines, totals } = useCartLines();

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "Cart" }]} eyebrow="Your order so far" title="Shopping Cart" />
      <div className="container-page py-12 lg:py-16">
        {!cart.ready ? (
          <div className="shimmer h-48 rounded-sm" aria-label="Loading your cart" />
        ) : lines.length === 0 ? (
          <div className="mx-auto max-w-md py-10 text-center">
            <ShoppingBag className="mx-auto size-12 text-olive" strokeWidth={1.2} aria-hidden />
            <h2 className="mt-5 text-4xl text-forest">Your cart is empty</h2>
            <p className="mt-3 text-muted-foreground">Add grains, pulses, oils or jaggery and send the whole order in one WhatsApp message.</p>
            <Link to="/shop" className={cn(btn.primary, "mt-8")}>
              Explore products <ArrowRight />
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-16">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-forest/15 pb-4">
                <h2 className="text-3xl text-forest">
                  {lines.length} product{lines.length === 1 ? "" : "s"}
                </h2>
                <AlertDialog>
                  <AlertDialogTrigger className="text-xs font-bold uppercase tracking-[0.16em] text-brown underline decoration-gold underline-offset-4 hover:text-destructive">Clear cart</AlertDialogTrigger>
                  <AlertDialogContent className="rounded-sm bg-ivory">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display text-3xl font-medium text-forest">Clear your cart?</AlertDialogTitle>
                      <AlertDialogDescription>All {totals.itemCount} items will be removed. This cannot be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-sm">Keep my cart</AlertDialogCancel>
                      <AlertDialogAction onClick={cart.clear} className="rounded-sm bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Clear cart
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
              <ul className="divide-y divide-border/70">
                {lines.map((line) => (
                  <CartLineRow key={line.key} line={line} />
                ))}
              </ul>
              <Link to="/shop" className="mt-6 inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-forest hover:text-amber">
                Continue shopping <ArrowRight className="size-4" />
              </Link>
            </div>

            <aside className="h-fit rounded-sm bg-cream p-6 lg:sticky lg:top-28 lg:p-8">
              <h2 className="text-3xl text-forest">Order summary</h2>
              <div className="mt-6">
                <CartSummary totals={totals} />
              </div>
              <div className="mt-6 grid gap-2.5">
                <Link to="/order-review" className={cn(btn.primary, "w-full")}>
                  Review order <ArrowRight />
                </Link>
                <WhatsAppAction message={buildOrderMessage(linesToOrder(lines))} className={cn(btn.whatsapp, "w-full")} withNote>
                  Order via WhatsApp
                </WhatsAppAction>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
