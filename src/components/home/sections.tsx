import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState, type ComponentType, type ReactNode, type SVGProps } from "react";

import farm from "@/assets/farm.webp";
import kitchen from "@/assets/kitchen.webp";
import {
  IconColdPress,
  IconHonest,
  IconMinimal,
  IconResidueFree,
  IconSelective,
  IconSourcing,
  IconTradition,
  IconTransparency,
} from "@/components/site/icons";
import { ProductCard } from "@/components/site/product-card";
import { Reveal } from "@/components/site/reveal";
import { SmartImage } from "@/components/site/smart-image";
import { btn, textLink } from "@/components/site/styles";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { faqs } from "@/content/faq";
import { processingShowcase } from "@/content/story";
import { useCatalog, type Category } from "@/lib/catalog";
import { categoryImage } from "@/lib/product-images";
import { WhatsAppAction } from "@/lib/use-whatsapp";
import { cn } from "@/lib/utils";
import { buildEnquiryMessage } from "@/lib/whatsapp";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export function SectionHeading({
  eyebrow,
  title,
  text,
  tone = "dark",
  align = "left",
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: string;
  tone?: "dark" | "light";
  align?: "left" | "center";
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && <p className={cn("eyebrow", tone === "light" ? "text-gold" : "text-olive")}>{eyebrow}</p>}
      <Tag className={cn("mt-4 text-4xl sm:text-5xl lg:text-[3.5rem]", tone === "light" ? "text-cream" : "text-forest")}>{title}</Tag>
      {text && <p className={cn("mt-5 text-base leading-relaxed", tone === "light" ? "text-cream/75" : "text-foreground/75")}>{text}</p>}
    </div>
  );
}

/* ---------- Brand values strip ---------- */

const values: { label: string; Icon: Icon }[] = [
  { label: "Honest Farm Sourcing", Icon: IconSourcing },
  { label: "Traditional Processing", Icon: IconTradition },
  { label: "Residue-Free Product Focus", Icon: IconResidueFree },
  { label: "Cold-Pressed Oils", Icon: IconColdPress },
  { label: "Minimal Processing", Icon: IconMinimal },
];

export function ValuesStrip() {
  return (
    <section aria-label="What we stand for" className="bg-forest text-cream">
      <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-6 py-8 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-cream/15 lg:py-7">
        {values.map(({ label, Icon }, index) => (
          <li key={label} className={cn("flex items-center gap-3 lg:justify-center lg:px-4", index === values.length - 1 && "col-span-2 sm:col-span-1")}>
            <Icon className="size-9 shrink-0 text-gold" />
            <span className="text-[0.72rem] font-bold uppercase leading-snug tracking-[0.14em]">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Categories ---------- */

const categoryLayout = [
  "col-span-2 aspect-[16/11] lg:col-span-6 lg:row-span-2 lg:aspect-auto lg:min-h-[35rem]",
  "aspect-[4/5] lg:col-span-3 lg:aspect-auto lg:min-h-[17rem]",
  "aspect-[4/5] lg:col-span-3 lg:aspect-auto lg:min-h-[17rem]",
  "aspect-[4/5] lg:col-span-3 lg:aspect-auto lg:min-h-[17rem]",
  "aspect-[4/5] lg:col-span-3 lg:aspect-auto lg:min-h-[17rem]",
  "col-span-2 aspect-[16/8] lg:col-span-12 lg:aspect-auto lg:min-h-[13rem]",
];

function CategoryCard({ category, count, className, large }: { category: Category; count: number; className?: string; large?: boolean }) {
  return (
    <Link
      to="/category/$slug"
      params={{ slug: category.slug }}
      className={cn(
        "group/cat relative block overflow-hidden rounded-sm shadow-soft transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-lift",
        className,
      )}
    >
      <SmartImage src={categoryImage(category)} alt="" className="absolute inset-0 size-full" imgClassName="group-hover/cat:scale-[1.06] duration-[1200ms]" sizes="(min-width: 1024px) 50vw, 100vw" />
      <div className="absolute inset-0 bg-linear-to-t from-forest-deep/95 via-forest-deep/45 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-6">
        <div className="min-w-0">
          <p className="eyebrow text-[0.6rem] text-gold">{count === 0 ? "Arriving soon" : `${count} product${count === 1 ? "" : "s"}`}</p>
          <h3 className={cn("mt-1.5 text-cream", large ? "text-3xl sm:text-5xl" : "text-xl sm:text-3xl")}>{category.name}</h3>
          {large && <p className="mt-2 hidden max-w-sm text-sm leading-relaxed text-cream/80 sm:block">{category.blurb}</p>}
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-cream/50 text-cream transition-colors duration-300 group-hover/cat:border-gold group-hover/cat:bg-gold group-hover/cat:text-forest-deep">
          <ArrowUpRight className="size-4" />
          <span className="sr-only">Explore {category.name}</span>
        </span>
      </div>
    </Link>
  );
}

export function CategoryGrid() {
  const { categories, products } = useCatalog();
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
      {categories.map((category, index) => (
        <CategoryCard
          key={category.slug}
          category={category}
          count={products.filter((p) => p.categorySlug === category.slug).length}
          className={categoryLayout[index] ?? "aspect-[4/5] lg:col-span-4 lg:aspect-auto lg:min-h-[17rem]"}
          large={index === 0}
        />
      ))}
    </div>
  );
}

export function CategoriesSection() {
  return (
    <section id="categories" className="scroll-mt-24 bg-ivory py-20 lg:py-28">
      <div className="container-page">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Shop by category"
            title="Explore Our Farm Essentials"
            text="From wholesome grains to traditionally pressed oils, explore our collection of everyday staples."
          />
          <Link to="/categories" className={textLink}>
            All categories <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <Reveal className="mt-12" delay={120}>
          <CategoryGrid />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Featured products ---------- */

export function FeaturedSection() {
  const { products } = useCatalog();
  const featured = products.filter((p) => p.featured).slice(0, 8);
  if (featured.length === 0) return null;
  return (
    <section className="relative bg-cream py-20 lg:py-28">
      <div className="grain pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-page relative">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Featured" title={<>Staples our kitchens <span className="italic text-amber">return to</span></>} />
          <Link to="/shop" className={textLink}>
            View all products <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-8 xl:grid-cols-4">
          {featured.map((product, index) => (
            <Reveal key={product.id} delay={(index % 4) * 80}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Traditional processing showcase ---------- */

export function ProcessingSection() {
  return (
    <section className="bg-ivory py-20 lg:py-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="How it is made"
            title={<>Processed the <span className="italic text-amber">traditional</span> way</>}
            text="Each family of products is handled with the method that suits it, and no more processing than it needs."
          />
        </Reveal>
        <ol className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
          {processingShowcase.map((item, index) => (
            <Reveal as="li" key={item.title} delay={index * 90} className={cn(index % 2 === 1 && "lg:mt-14")}>
              <Link to="/category/$slug" params={{ slug: item.category }} className="group/proc block">
                <SmartImage
                  src={item.image}
                  alt={item.alt}
                  className={cn("aspect-[3/4] shadow-soft", index % 2 === 0 ? "rounded-t-full" : "rounded-b-full")}
                  imgClassName="group-hover/proc:scale-[1.05] duration-[1200ms]"
                  sizes="(min-width: 1024px) 18vw, (min-width: 640px) 45vw, 90vw"
                />
                <p className="mt-6 font-display text-lg text-gold">0{index + 1}</p>
                <h3 className="mt-1 text-2xl text-forest transition-colors group-hover/proc:text-amber">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground/75">{item.text}</p>
              </Link>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- About ---------- */

export function AboutSection({ withButton = true, headingAs = "h2" }: { withButton?: boolean; headingAs?: "h1" | "h2" }) {
  const { settings } = useCatalog();
  const paragraphs = settings.aboutBody.split(/\n\s*\n/).filter(Boolean);
  const Heading = headingAs;
  return (
    <section className="relative overflow-hidden bg-cream py-20 lg:py-32">
      <div className="grain pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-page relative grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-24">
        <Reveal className="relative pb-16 pr-10 sm:pr-20 lg:pb-24">
          <SmartImage src={farm} alt="Farmland with ripening crops and dark fertile soil at golden hour" className="aspect-[4/5] rounded-sm shadow-lift" sizes="(min-width: 1024px) 40vw, 85vw" />
          <div className="absolute bottom-0 right-0 w-[52%] border-[6px] border-cream shadow-lift">
            <SmartImage src={kitchen} alt="Jars of dals and grains on a kitchen shelf" className="aspect-square" sizes="(min-width: 1024px) 22vw, 45vw" />
          </div>
          <p className="eyebrow absolute -left-1 top-8 hidden origin-top-left -rotate-90 translate-y-full text-olive xl:block" aria-hidden>
            Soil · Farmer · Kitchen
          </p>
        </Reveal>
        <Reveal delay={120}>
          <p className="eyebrow text-olive">About us</p>
          <Heading className="mt-4 text-4xl text-forest sm:text-5xl lg:text-[3.5rem]">{settings.aboutHeading}</Heading>
          <div className="mt-7 space-y-5 text-base leading-relaxed text-foreground/80">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className={cn(index === 0 && "font-display text-2xl leading-snug text-forest")}>
                {paragraph}
              </p>
            ))}
          </div>
          {withButton && (
            <Link to="/about" className={cn(btn.primary, "mt-9")}>
              Read Our Story <ArrowRight />
            </Link>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Our Promise ---------- */

const pillars: { title: string; text: string; Icon: Icon }[] = [
  { title: "Selective Produce", text: "Produce chosen with care, harvested at the appropriate maturity.", Icon: IconSelective },
  { title: "Honest Sourcing", text: "Working with dedicated farmers who follow natural farming practices.", Icon: IconHonest },
  { title: "Traditional Processing", text: "Clean processing, traditional milling and cold pressing.", Icon: IconTradition },
  { title: "Transparency", text: "Clear answers about what you are buying, whenever you ask.", Icon: IconTransparency },
];

export function PromiseSection() {
  const { settings } = useCatalog();
  return (
    <section className="relative bg-forest text-cream">
      <div className="grain pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="container-page relative py-20 lg:py-28">
        <Reveal className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-end lg:gap-20">
          <SectionHeading eyebrow="What we hold ourselves to" title="Our Promise" tone="light" />
          <p className="font-display text-2xl leading-snug text-cream/90 sm:text-3xl">{settings.promiseText}</p>
        </Reveal>
        <ul className="mt-14 grid gap-px overflow-hidden rounded-sm bg-cream/15 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map(({ title, text, Icon }, index) => (
            <Reveal as="li" key={title} delay={index * 90} className="bg-forest p-7 lg:p-9">
              <div className="flex items-start justify-between">
                <Icon className="size-14 text-gold" />
                <span className="font-display text-xl text-cream/35">0{index + 1}</span>
              </div>
              <h3 className="mt-8 text-2xl text-cream">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/70">{text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Complete collection ---------- */

export function CollectionSection() {
  const { products, categories } = useCatalog();
  const [category, setCategory] = useState<string | null>(null);
  const visible = category ? products.filter((p) => p.categorySlug === category) : products;
  const chip = (selected: boolean) =>
    cn(
      "h-10 shrink-0 rounded-full border px-5 text-xs font-semibold transition-colors",
      selected ? "border-forest bg-forest text-cream" : "border-input text-forest hover:border-forest",
    );
  return (
    <section id="collection" className="scroll-mt-24 bg-ivory py-20 lg:py-28">
      <div className="container-page">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="The complete collection" title="Every staple, in one place" text="Choose a pack size, set the quantity and add it to your cart. Your whole order goes out in one WhatsApp message." />
          <Link to="/shop" className={btn.outline}>
            View All Products <ArrowRight />
          </Link>
        </Reveal>
        <div role="group" aria-label="Filter the collection by category" className="-mx-[1.125rem] mt-10 flex gap-2 overflow-x-auto px-[1.125rem] pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)} className={chip(category === null)}>
            All Products ({products.length})
          </button>
          {categories
            .filter((c) => products.some((p) => p.categorySlug === c.slug))
            .map((c) => (
              <button key={c.slug} type="button" aria-pressed={category === c.slug} onClick={() => setCategory(c.slug)} className={chip(category === c.slug)}>
                {c.name}
              </button>
            ))}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-8 xl:grid-cols-4">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

export function FaqList() {
  return (
    <Accordion type="single" collapsible className="border-t border-forest/15">
      {faqs.map((faq, index) => (
        <AccordionItem key={faq.question} value={`faq-${index}`} className="border-b border-forest/15">
          <AccordionTrigger className="gap-6 py-5 text-left font-display text-xl font-medium text-forest hover:text-amber hover:no-underline sm:text-2xl">{faq.question}</AccordionTrigger>
          <AccordionContent className="max-w-2xl pb-6 text-base leading-relaxed text-foreground/75">{faq.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function FaqSection() {
  return (
    <section className="relative bg-cream py-20 lg:py-28">
      <div className="grain pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-page relative grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-20">
        <Reveal>
          <SectionHeading eyebrow="Good to know" title="Questions, answered" text="How ordering works, what the pack sizes are and how to reach us." />
          <Link to="/faq" className={cn(textLink, "mt-8")}>
            All questions <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <Reveal delay={120}>
          <FaqList />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- WhatsApp enquiry call to action ---------- */

export function WhatsAppCta() {
  const { settings } = useCatalog();
  return (
    <section className="relative overflow-hidden bg-brown text-cream">
      <div className="grain pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <svg className="pointer-events-none absolute -right-10 top-1/2 hidden h-[140%] -translate-y-1/2 text-gold/25 lg:block" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="0.5" aria-hidden>
        <path d="M24 46V10M24 10c-2-3-2-6 0-9 2 3 2 6 0 9ZM24 20c-5 0-9-3-10-8 5 0 9 3 10 8ZM24 20c5 0 9-3 10-8-5 0-9 3-10 8ZM24 31c-5 0-9-3-10-8 5 0 9 3 10 8ZM24 31c5 0 9-3 10-8-5 0-9 3-10 8ZM24 42c-5 0-9-3-10-8 5 0 9 3 10 8ZM24 42c5 0 9-3 10-8-5 0-9 3-10 8Z" />
      </svg>
      <Reveal className="container-page relative py-20 lg:py-24">
        <p className="eyebrow text-gold">Order or ask anything</p>
        <h2 className="mt-4 max-w-3xl text-4xl text-cream sm:text-5xl lg:text-6xl">
          Talk to us directly <span className="italic text-gold">on WhatsApp</span>
        </h2>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-cream/80">
          Ask about a product, check today's price or send your whole cart. We confirm availability, final price and delivery charges before anything is finalised.
        </p>
        <div className="mt-9 flex flex-wrap items-start gap-3">
          <div>
            <WhatsAppAction message={buildEnquiryMessage(settings.brandName)} className={btn.light} withNote noteClassName="mt-2 max-w-xs text-xs leading-relaxed text-cream/70">
              Chat on WhatsApp
            </WhatsAppAction>
          </div>
          <Link to="/shop" className={btn.lightOutline}>
            Browse products
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
