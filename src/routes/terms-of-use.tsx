import { createFileRoute } from "@tanstack/react-router";

import { PolicyPage } from "@/components/site/policy-page";
import { policyDrafts } from "@/content/policies";
import { policyQuery } from "@/lib/catalog";
import { pageHead } from "@/lib/seo";

const draft = policyDrafts["terms-of-use"];

export const Route = createFileRoute("/terms-of-use")({
  loader: ({ context }) => context.queryClient.ensureQueryData(policyQuery(draft.slug)),
  head: ({ matches }) => pageHead({ matches, title: draft.title, description: draft.summary, path: "/terms-of-use", type: "article" }),
  component: () => <PolicyPage slug={draft.slug} />,
});
