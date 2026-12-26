<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Brand settings are central.** Defaults live in `src/config/brand.ts`; admin overrides are stored in the `site_settings` table and merged by `mergeSettings`. Never hardcode brand name, contact details or WhatsApp number in a component. Why: the business replaces them later without a redesign.
- **Catalog is data-driven from Lovable Cloud.** Products, categories, settings and policy overrides are read through `src/lib/catalog.ts` (`catalogQuery`, loaded once in the root route). Pack sizes are a JSON list of `{ size, price|null, available }` on the product row. Why: one source for cards, search, cart, sitemap and admin.
- **Image references are separate from product data.** `src/lib/product-images.ts` maps slugs to temporary pictures; a product's uploaded `images` always win. All pictures render through `SmartImage`. Why: photos can be replaced without touching layouts.
- **Uploads go through the server.** The image bucket is private; `uploadImage` (admin-checked server function) writes it and `/api/public/media/$` serves it. Why: public buckets are blocked in this workspace.
- **Admin access is a `user_roles` row checked by `has_role`.** RLS enforces every write; the `/admin` screen only shapes the UI. Sign-in is Lovable Auth; never call `supabase.auth`.
- **WhatsApp messages and links come only from `src/lib/whatsapp.ts`.** Why: one tested place for message format, encoding and the "not configured" rule.
- **Policy text** defaults live in `src/content/policies.ts`; `[[...]]` marks undecided business terms and is highlighted until replaced.
- **Styling uses the tokens in `src/styles.css`** (forest, olive, cream, ivory, sand, brown, amber, gold) and the shared button classes in `src/components/site/styles.ts`.
