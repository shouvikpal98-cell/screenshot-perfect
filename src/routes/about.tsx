import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import harvest from "@/assets/harvest.webp";
import { AboutSection, PromiseSection, WhatsAppCta } from "@/components/home/sections";
import { IconSelective, IconSourcing } from "@/components/site/icons";
import { Breadcrumbs } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { SmartImage } from "@/components/site/smart-image";
import { btn } from "@/components/site/styles";
import { mission, vision } from "@/content/story";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: ({ matches }) =>
    pageHead({
      matches,
      title: "About Us",
      description: "Rooted in soil, made for the kitchen. Our story, vision and mission: honest sourcing, appropriate harvesting and minimal processing.",
      path: "/about",
    }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <div className="bg-cream">
        <div className="container-page pt-8 lg:pt-10">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Our Story" }]} />
        </div>
      </div>
      <AboutSection withButton={false} headingAs="h1" />

      <section className="bg-ivory py-20 lg:py-28">
        <div className="container-page">
          <div className="grid gap-px overflow-hidden rounded-sm bg-border lg:grid-cols-2">
            <Reveal className="relative bg-ivory p-8 sm:p-12 lg:p-16">
              <IconSelective className="absolute right-8 top-8 size-24 text-olive/25" />
              <p className="eyebrow text-olive">Where we are headed</p>
              <h2 className="mt-4 text-5xl text-forest sm:text-6xl">Vision</h2>
              <p className="mt-8 font-display text-2xl leading-snug text-foreground/85">{vision}</p>
            </Reveal>
            <Reveal delay={120} className="relative bg-cream p-8 sm:p-12 lg:p-16">
              <IconSourcing className="absolute right-8 top-8 size-24 text-olive/25" />
              <p className="eyebrow text-olive">What we do every day</p>
              <h2 className="mt-4 text-5xl text-forest sm:text-6xl">Mission</h2>
              <p className="mt-8 font-display text-2xl leading-snug text-foreground/85">{mission}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <PromiseSection />

      <section className="bg-ivory py-20 lg:py-28">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20">
          <Reveal>
            <p className="eyebrow text-olive">How we farm and process</p>
            <h2 className="mt-4 text-4xl text-forest sm:text-5xl">Soil first, then everything else</h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/75">
              Natural farming practices, appropriate harvesting and traditional processing shape every product we offer. Read how each stage works.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/philosophy" className={btn.primary}>
                Our Farming Philosophy <ArrowRight />
              </Link>
              <Link to="/shop" className={btn.outline}>
                Explore Products
              </Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <SmartImage src={harvest} alt="Bundles of mature wheat and millet ears" className="aspect-[4/3] rounded-sm shadow-lift" sizes="(min-width: 1024px) 40vw, 90vw" />
          </Reveal>
        </div>
      </section>
      <WhatsAppCta />
    </>
  );
}
