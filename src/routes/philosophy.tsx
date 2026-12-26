import { createFileRoute } from "@tanstack/react-router";

import { ProcessingSection, WhatsAppCta } from "@/components/home/sections";
import { StorySection } from "@/components/home/story";
import { IconMinimal, IconSelective, IconSourcing, IconTradition } from "@/components/site/icons";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/site/reveal";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/philosophy")({
  head: ({ matches }) =>
    pageHead({
      matches,
      title: "Our Farming Philosophy",
      description: "Soil health, natural farming practices, appropriate harvesting, minimal processing and traditional methods: how our food staples are grown and prepared.",
      path: "/philosophy",
    }),
  component: PhilosophyPage,
});

const principles = [
  {
    Icon: IconSourcing,
    title: "Soil health comes first",
    text: "Good food starts with living soil. We work with dedicated farmers who follow natural farming practices and focus on the health of their land.",
  },
  {
    Icon: IconSelective,
    title: "Harvested when ready",
    text: "Crops are harvested at the appropriate maturity, and produce is selected with care before it moves any further.",
  },
  {
    Icon: IconMinimal,
    title: "As little processing as possible",
    text: "Cleaning and grading, and not much more. Minimal processing preserves the natural character of everyday staples.",
  },
  {
    Icon: IconTradition,
    title: "Traditional methods",
    text: "Traditional milling for flours, Lakdi Ghana cold pressing for oils and unrefined jaggery prepared the traditional way.",
  },
];

function PhilosophyPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Home", to: "/" }, { label: "Our Philosophy" }]}
        eyebrow="Our farming philosophy"
        title={<>Every great meal begins <span className="italic text-amber">in the soil</span></>}
        text="It starts with the soil, the farmer, and the care taken at every stage of production. These are the principles we source and process by."
      />
      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-page">
          <ol className="grid gap-x-16 gap-y-14 md:grid-cols-2">
            {principles.map(({ Icon, title, text }, index) => (
              <Reveal as="li" key={title} delay={(index % 2) * 100} className="grid grid-cols-[auto_minmax(0,1fr)] gap-6 border-t border-forest/15 pt-8">
                <Icon className="size-16 text-olive" />
                <div>
                  <p className="font-display text-lg text-gold">0{index + 1}</p>
                  <h2 className="mt-1 text-3xl text-forest sm:text-4xl">{title}</h2>
                  <p className="mt-4 text-base leading-relaxed text-foreground/75">{text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <StorySection />
      <ProcessingSection />
      <WhatsAppCta />
    </>
  );
}
