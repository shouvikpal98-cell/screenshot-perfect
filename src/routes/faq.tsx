import { createFileRoute } from "@tanstack/react-router";

import { FaqList, WhatsAppCta } from "@/components/home/sections";
import { PageHeader } from "@/components/site/page-header";
import { faqs } from "@/content/faq";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/faq")({
  head: ({ matches }) =>
    pageHead({
      matches,
      title: "Frequently Asked Questions",
      description: "How to order on WhatsApp, pack sizes, prices, delivery enquiries, Lakdi Ghana cold pressing, returns and refunds.",
      path: "/faq",
      jsonLd: () => ({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
      }),
    }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Home", to: "/" }, { label: "FAQ" }]} eyebrow="Good to know" title="Frequently Asked Questions" text="How ordering works, what the pack sizes are and how to reach us." />
      <div className="container-page max-w-4xl py-12 lg:py-20">
        <FaqList />
      </div>
      <WhatsAppCta />
    </>
  );
}
