import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useState } from "react";

import { CartSummary, linesToOrder } from "@/components/site/cart-drawer";
import { PageHeader } from "@/components/site/page-header";
import { SmartImage } from "@/components/site/smart-image";
import { btn, field } from "@/components/site/styles";
import { useCart, useCartLines } from "@/lib/cart";
import { pageHead } from "@/lib/seo";
import { WhatsAppAction } from "@/lib/use-whatsapp";
import { cn } from "@/lib/utils";
import { buildOrderMessage } from "@/lib/whatsapp";

export const Route = createFileRoute("/order-review")({
  head: ({ matches }) =>
    pageHead({ matches, title: "Review Your WhatsApp Order", description: "Check your order, add optional delivery details and open WhatsApp to send it.", path: "/order-review", noindex: true }),
  component: OrderReviewPage,
});

function OrderReviewPage() {
  const cart = useCart();
  const { lines, totals } = useCartLines();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [pin, setPin] = useState("");
  const [notes, setNotes] = useState("");

  const pinInvalid = pin !== "" && !/^\d{6}$/.test(pin);
  const message = buildOrderMessage(linesToOrder(lines), { name, city, pin: pinInvalid ? "" : pin, notes });
  const label = "eyebrow mb-2 block text-forest";

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", to: "/" }, { label: "Order review" }]}
        eyebrow="Almost there"
        title="Review Your WhatsApp Order"
        text="Check your order below. When you continue, WhatsApp opens with this message ready. Nothing is sent until you press send there."
      />
      <div className="container-page py-12 lg:py-16">
        {!cart.ready ? (
          <div className="shimmer h-48 rounded-sm" aria-label="Loading your order" />
        ) : lines.length === 0 ? (
          <div className="mx-auto max-w-md py-10 text-center">
            <ShoppingBag className="mx-auto size-12 text-olive" strokeWidth={1.2} aria-hidden />
            <h2 className="mt-5 text-4xl text-forest">Nothing to review yet</h2>
            <p className="mt-3 text-muted-foreground">Add products to your cart first, then come back to send your order.</p>
            <Link to="/shop" className={cn(btn.primary, "mt-8")}>
              Explore products <ArrowRight />
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <h2 className="text-3xl text-forest">Your order</h2>
              <ol className="mt-5 divide-y divide-border/70 border-y border-border/70">
                {lines.map((line, index) => (
                  <li key={line.key} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 py-4">
                    <SmartImage src={line.image} alt="" className="size-16 rounded-sm" />
                    <div className="min-w-0">
                      <p className="font-display text-xl leading-tight text-forest">
                        {index + 1}. {line.name}
                      </p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-olive">Pack size: {line.size}</p>
                    </div>
                    <p className="text-sm font-semibold tabular-nums text-forest">× {line.quantity}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-6">
                <CartSummary totals={totals} />
              </div>
              <Link to="/cart" className="mt-6 inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-forest hover:text-amber">
                Edit cart <ArrowRight className="size-4" />
              </Link>

              <h2 className="mt-12 text-3xl text-forest">Delivery details</h2>
              <p className="mt-2 text-sm text-muted-foreground">All optional. Anything you fill in is added to your message; nothing is stored on this website.</p>
              <form className="mt-6 grid gap-5 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()} noValidate>
                <div className="sm:col-span-2">
                  <label htmlFor="order-name" className={label}>
                    Customer name
                  </label>
                  <input id="order-name" className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
                </div>
                <div>
                  <label htmlFor="order-city" className={label}>
                    Delivery city
                  </label>
                  <input id="order-city" className={field} value={city} onChange={(e) => setCity(e.target.value)} maxLength={60} autoComplete="address-level2" />
                </div>
                <div>
                  <label htmlFor="order-pin" className={label}>
                    PIN code
                  </label>
                  <input
                    id="order-pin"
                    className={cn(field, pinInvalid && "border-destructive")}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    inputMode="numeric"
                    autoComplete="postal-code"
                    aria-invalid={pinInvalid}
                    aria-describedby={pinInvalid ? "order-pin-error" : undefined}
                  />
                  {pinInvalid && (
                    <p id="order-pin-error" className="mt-1.5 text-xs text-destructive">
                      A PIN code has 6 digits. It will be left out until it is complete.
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="order-notes" className={label}>
                    Additional instructions
                  </label>
                  <textarea id="order-notes" className={cn(field, "h-28 resize-y py-3")} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} />
                </div>
              </form>
            </div>

            <aside className="h-fit rounded-sm bg-cream p-6 lg:sticky lg:top-28 lg:p-8">
              <h2 className="text-3xl text-forest">Your WhatsApp message</h2>
              <p className="mt-2 text-sm text-muted-foreground">This is exactly what will be placed in the chat. You can still edit it in WhatsApp.</p>
              <pre data-testid="order-message" className="mt-5 max-h-[28rem] overflow-auto whitespace-pre-wrap break-words rounded-sm border border-border bg-ivory p-4 font-sans text-sm leading-relaxed text-foreground">
                {message}
              </pre>
              <div className="mt-6">
                <WhatsAppAction message={message} className={cn(btn.whatsapp, "w-full")} withNote>
                  Open WhatsApp to send
                </WhatsAppAction>
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
