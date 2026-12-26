import { createFileRoute } from "@tanstack/react-router";
import { Clock, Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { useState } from "react";

import { WhatsAppIcon } from "@/components/site/icons";
import { PageHeader } from "@/components/site/page-header";
import { btn, field } from "@/components/site/styles";
import { useCatalog } from "@/lib/catalog";
import { pageHead } from "@/lib/seo";
import { useWhatsapp, WHATSAPP_DISABLED_NOTE } from "@/lib/use-whatsapp";
import { cn } from "@/lib/utils";
import { buildEnquiryMessage } from "@/lib/whatsapp";

export const Route = createFileRoute("/contact")({
  head: ({ matches }) =>
    pageHead({ matches, title: "Contact Us", description: "Get in touch on WhatsApp for orders, prices, delivery and product questions.", path: "/contact" }),
  component: ContactPage,
});

function ContactPage() {
  const { settings } = useCatalog();
  const whatsapp = useWhatsapp();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);

  const enquiry = whatsapp.link(buildEnquiryMessage(settings.brandName));
  const details = [
    settings.phone && { Icon: Phone, label: "Phone", value: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, "")}` },
    settings.email && { Icon: Mail, label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    settings.address && { Icon: MapPin, label: "Address", value: settings.address },
    settings.hours && { Icon: Clock, label: "Working hours", value: settings.hours },
  ].filter(Boolean) as { Icon: typeof Phone; label: string; value: string; href?: string }[];
  const socials = [
    { href: settings.instagram, label: "Instagram", Icon: Instagram },
    { href: settings.facebook, label: "Facebook", Icon: Facebook },
    { href: settings.youtube, label: "YouTube", Icon: Youtube },
  ].filter((social) => social.href);

  const messageText = text.trim();
  const composed = `Hello ${settings.brandName},${name.trim() ? ` my name is ${name.trim()}.` : ""}\n\n${messageText}`;
  const waHref = whatsapp.link(composed);
  const mailHref = settings.email ? `mailto:${settings.email}?subject=${encodeURIComponent(`Enquiry for ${settings.brandName}`)}&body=${encodeURIComponent(composed)}` : null;
  const target = waHref ?? mailHref;
  const invalid = touched && !messageText;
  const label = "eyebrow mb-2 block text-forest";

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]}
        eyebrow="Get in touch"
        title="Contact Us"
        text="Questions about a product, today's price or delivery to your area? We are happy to help."
      />
      <div className="container-page grid gap-14 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20 lg:py-20">
        <div>
          <h2 className="text-4xl text-forest">Reach us directly</h2>
          <div className="mt-8 rounded-sm bg-forest p-7 text-cream">
            <WhatsAppIcon className="size-9 text-gold" />
            <p className="mt-4 font-display text-3xl">WhatsApp</p>
            <p className="mt-2 text-sm leading-relaxed text-cream/75">The quickest way to order, check a price or ask a question.</p>
            {enquiry ? (
              <a href={enquiry} target="_blank" rel="noopener noreferrer" className={cn(btn.light, "mt-6")}>
                <WhatsAppIcon /> Chat on WhatsApp
              </a>
            ) : (
              <p className="mt-5 border-l-2 border-gold pl-4 text-sm leading-relaxed text-cream/85">{WHATSAPP_DISABLED_NOTE}</p>
            )}
          </div>

          {details.length > 0 ? (
            <dl className="mt-8 divide-y divide-border/70 border-y border-border/70">
              {details.map(({ Icon, label: itemLabel, value, href }) => (
                <div key={itemLabel} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 py-5">
                  <Icon className="mt-0.5 size-5 text-olive" strokeWidth={1.5} aria-hidden />
                  <div>
                    <dt className="eyebrow text-olive">{itemLabel}</dt>
                    <dd className="mt-1.5 whitespace-pre-line text-base text-foreground">
                      {href ? (
                        <a href={href} className="underline decoration-gold underline-offset-4 hover:text-amber">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-8 text-sm leading-relaxed text-muted-foreground">Our phone number, email, address and working hours will be listed here shortly.</p>
          )}

          {socials.length > 0 && (
            <ul className="mt-8 flex gap-3">
              {socials.map(({ href, label: socialLabel, Icon }) => (
                <li key={socialLabel}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={socialLabel} className="flex size-11 items-center justify-center rounded-full border border-forest/25 text-forest transition-colors hover:bg-forest hover:text-cream">
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-sm bg-cream p-7 sm:p-10">
          <h2 className="text-4xl text-forest">Send an enquiry</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Write your question here and we will open {waHref || !mailHref ? "WhatsApp" : "your email app"} with it ready to send. Nothing is stored on this website.
          </p>
          <form
            className="mt-8 grid gap-5"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              setTouched(true);
              if (!messageText || !target) return;
              window.open(target, "_blank", "noopener,noreferrer");
            }}
          >
            <div>
              <label htmlFor="contact-name" className={label}>
                Your name <span className="font-medium normal-case tracking-normal text-muted-foreground">(optional)</span>
              </label>
              <input id="contact-name" className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="contact-message" className={label}>
                Your message
              </label>
              <textarea
                id="contact-message"
                className={cn(field, "h-40 resize-y py-3", invalid && "border-destructive")}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={1000}
                required
                aria-invalid={invalid}
                aria-describedby={invalid ? "contact-message-error" : undefined}
              />
              {invalid && (
                <p id="contact-message-error" className="mt-1.5 text-xs text-destructive">
                  Please write your message first.
                </p>
              )}
            </div>
            <div>
              <button type="submit" disabled={!target} className={cn(waHref || !mailHref ? btn.whatsapp : btn.primary, "w-full sm:w-auto")}>
                {waHref || !mailHref ? <WhatsAppIcon /> : <Mail />}
                {waHref || !mailHref ? "Continue on WhatsApp" : "Continue in email"}
              </button>
              {!target && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{WHATSAPP_DISABLED_NOTE}</p>}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
