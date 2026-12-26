import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";

import { PageHeader } from "@/components/site/page-header";
import { policyDrafts, policyOrder, type PolicySlug } from "@/content/policies";
import { policyQuery, useCatalog } from "@/lib/catalog";
import { WhatsAppAction } from "@/lib/use-whatsapp";
import { buildEnquiryMessage } from "@/lib/whatsapp";

type Block = { kind: "heading"; text: string; id: string } | { kind: "paragraph"; text: string } | { kind: "list"; items: string[] };

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function parsePolicy(body: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of body.replace(/\r/g, "").split("\n")) {
    const line = chunk.trim();
    if (!line) continue;
    if (line.startsWith("## ")) {
      const text = line.slice(3).trim();
      blocks.push({ kind: "heading", text, id: slugify(text) });
    } else if (line.startsWith("- ")) {
      const last = blocks[blocks.length - 1];
      if (last?.kind === "list") last.items.push(line.slice(2).trim());
      else blocks.push({ kind: "list", items: [line.slice(2).trim()] });
    } else {
      blocks.push({ kind: "paragraph", text: line });
    }
  }
  return blocks;
}

/** Highlights [[decisions still to be made]] so they cannot be missed before publishing. */
function Rich({ text }: { text: string }): ReactNode {
  return text.split(/(\[\[.*?\]\])/g).map((part, index) =>
    part.startsWith("[[") ? (
      <mark key={index} className="rounded-sm bg-gold/35 px-1.5 py-0.5 font-medium text-foreground">
        {part.slice(2, -2)}
      </mark>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export function PolicyPage({ slug }: { slug: PolicySlug }) {
  const { settings } = useCatalog();
  const override = useSuspenseQuery(policyQuery(slug)).data;
  const draft = policyDrafts[slug];
  const title = override?.title || draft.title;
  const body = (override?.body || draft.body).replaceAll("{{brand}}", settings.brandName);
  const updated = new Date(override?.updatedAt ?? draft.updated).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  const blocks = parsePolicy(body);
  const headings = blocks.filter((b): b is Extract<Block, { kind: "heading" }> => b.kind === "heading");
  const pending = body.includes("[[");
  const contact = [
    settings.phone && { label: "Phone", value: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, "")}` },
    settings.email && { label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    settings.address && { label: "Address", value: settings.address },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: title }]} eyebrow="Policies" title={title} text={draft.summary}>
        <p className="mt-6 text-sm text-muted-foreground">Last updated: {updated}</p>
      </PageHeader>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20 lg:py-20">
        <aside>
          <div className="lg:sticky lg:top-28">
            {headings.length > 2 && (
              <nav aria-label="On this page">
                <p className="eyebrow text-olive">On this page</p>
                <ol className="mt-4 space-y-2.5 border-l border-border pl-4 text-sm">
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a href={`#${heading.id}`} className="text-foreground/70 transition-colors hover:text-amber">
                        {heading.text}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="#contact-us" className="text-foreground/70 transition-colors hover:text-amber">
                      Contact us
                    </a>
                  </li>
                </ol>
              </nav>
            )}
            <nav aria-label="Other policies" className="mt-10 hidden lg:block">
              <p className="eyebrow text-olive">All policies</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {policyOrder.map((other) => (
                  <li key={other}>
                    <Link to={`/${other}`} className="text-foreground/70 transition-colors hover:text-amber data-[status=active]:font-semibold data-[status=active]:text-forest">
                      {policyDrafts[other].title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        <article className="min-w-0 max-w-3xl">
          {pending && (
            <p role="note" className="mb-10 border-l-2 border-amber bg-cream px-5 py-4 text-sm leading-relaxed text-foreground/80">
              <strong className="font-semibold text-forest">Draft for business approval.</strong> Highlighted passages are decisions the business still has to confirm. This policy is not final until they are replaced.
            </p>
          )}
          <div className="space-y-5 text-base leading-relaxed text-foreground/80">
            {blocks.map((block, index) =>
              block.kind === "heading" ? (
                <h2 key={index} id={block.id} className="scroll-mt-28 pt-6 text-3xl text-forest first:pt-0 sm:text-4xl">
                  {block.text}
                </h2>
              ) : block.kind === "list" ? (
                <ul key={index} className="list-disc space-y-2 pl-6 marker:text-gold">
                  {block.items.map((item, i) => (
                    <li key={i}>
                      <Rich text={item} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p key={index}>
                  <Rich text={block.text} />
                </p>
              ),
            )}

            <h2 id="contact-us" className="scroll-mt-28 pt-6 text-3xl text-forest sm:text-4xl">
              Contact us
            </h2>
            <p>If you have a question about this policy, please get in touch with {settings.brandName}.</p>
            {contact.length > 0 ? (
              <dl className="divide-y divide-border/70 border-y border-border/70 text-sm">
                {contact.map((item) => (
                  <div key={item.label} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 py-3">
                    <dt className="font-semibold text-forest">{item.label}</dt>
                    <dd className="whitespace-pre-line">{item.href ? <a href={item.href} className="underline decoration-gold underline-offset-4 hover:text-amber">{item.value}</a> : item.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <div className="flex flex-wrap items-start gap-3 pt-2">
              <div>
                <WhatsAppAction
                  message={buildEnquiryMessage(settings.brandName)}
                  className="inline-flex h-11 items-center gap-2 rounded-sm bg-whatsapp px-5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ivory hover:brightness-90 disabled:opacity-50 [&_svg]:size-4"
                  withNote
                >
                  Message us on WhatsApp
                </WhatsAppAction>
              </div>
              <Link to="/contact" className="inline-flex h-11 items-center rounded-sm border border-forest/35 px-5 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-forest hover:bg-forest hover:text-cream">
                Contact page
              </Link>
            </div>
          </div>
        </article>
      </div>
    </>
  );
}
