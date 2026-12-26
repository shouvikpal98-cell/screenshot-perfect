import { createFileRoute } from "@tanstack/react-router";

import { Hero } from "@/components/home/hero";
import {
  AboutSection,
  CategoriesSection,
  CollectionSection,
  FaqSection,
  FeaturedSection,
  ProcessingSection,
  PromiseSection,
  ValuesStrip,
  WhatsAppCta,
} from "@/components/home/sections";
import { StorySection } from "@/components/home/story";
import { defaultSettings } from "@/config/brand";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: ({ matches }) =>
    pageHead({
      matches,
      title: "Farm-to-Kitchen Grains, Pulses, Cold-Pressed Oils & Jaggery",
      description: defaultSettings.description,
      path: "/",
      jsonLd: ({ brandName, siteUrl }) => ({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: brandName,
        description: defaultSettings.description,
        ...(siteUrl ? { url: siteUrl } : {}),
      }),
    }),
  component: Home,
});

function Home() {
  return (
    <>
      <Hero />
      <ValuesStrip />
      <CategoriesSection />
      <FeaturedSection />
      <StorySection />
      <ProcessingSection />
      <AboutSection />
      <PromiseSection />
      <CollectionSection />
      <FaqSection />
      <WhatsAppCta />
    </>
  );
}
