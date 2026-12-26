import { createFileRoute } from "@tanstack/react-router";

import { PolicyPage } from "@/components/site/policy-page";
import { policyDrafts } from "@/content/policies";
import { policyQuery } from "@/lib/catalog";
import { pageHead } from "@/lib/seo";

const draft = policyDrafts["privacy-policy"];

export const Route = createFileRoute("/privacy-policy")({
  loader: ({ context }) => context.queryClient.ensureQueryData(policyQuery(draft.slug)),
  head: ({ matches }) => pageHead({ matches, title: draft.title, description: draft.summary, path: "/privacy-policy", type: "article" }),
  component: () => <PolicyPage slug={draft.slug} />,
});
