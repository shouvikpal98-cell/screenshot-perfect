import { useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { adminQuery, slugify, type AdminData } from "@/components/admin/data";
import { ImageUploadButton } from "@/components/admin/image-upload";
import { SmartImage } from "@/components/site/smart-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { defaultSettings, settingsFields } from "@/config/brand";
import { policyDrafts, policyOrder, type PolicySlug } from "@/content/policies";
import { supabase } from "@/integrations/supabase/client";
import { catalogQuery, policyQuery, type Category } from "@/lib/catalog";
import { categoryImage } from "@/lib/product-images";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";

function useRefresh() {
  const queryClient = useQueryClient();
  return () => Promise.all([queryClient.invalidateQueries({ queryKey: adminQuery.queryKey }), queryClient.invalidateQueries({ queryKey: catalogQuery.queryKey })]);
}

/* ---------- Categories ---------- */

function CategoryRow({ category, productCount }: { category: Category; productCount: number }) {
  const refresh = useRefresh();
  const [name, setName] = useState(category.name);
  const [blurb, setBlurb] = useState(category.blurb);
  const [sortOrder, setSortOrder] = useState(String(category.sortOrder));
  const [busy, setBusy] = useState(false);
  const dirty = name !== category.name || blurb !== category.blurb || sortOrder !== String(category.sortOrder);

  const update = async (changes: { name?: string; blurb?: string; sort_order?: number; image_url?: string | null }, message: string) => {
    setBusy(true);
    const { error } = await supabase.from("categories").update(changes).eq("slug", category.slug);
    setBusy(false);
    if (error) toast.error("The category could not be saved. Please try again.");
    else toast.success(message);
    await refresh();
  };

  const remove = async () => {
    setBusy(true);
    const { error } = await supabase.from("categories").delete().eq("slug", category.slug);
    setBusy(false);
    if (error) toast.error("The category could not be deleted. Please try again.");
    else toast.success("Category deleted");
    await refresh();
  };

  return (
    <li className="grid gap-4 p-4 sm:grid-cols-[auto_minmax(0,1fr)]">
      <div>
        <SmartImage src={categoryImage(category)} alt="" className="size-24 rounded-sm" />
        <div className="mt-2 grid gap-1">
          <ImageUploadButton label="Replace" onUploaded={(urls) => void update({ image_url: urls[0] ?? null }, "Category picture updated")} />
          {category.imageUrl && (
            <button type="button" className="text-left text-xs font-semibold text-destructive underline" onClick={() => void update({ image_url: null }, "Category picture reset")}>
              Use default picture
            </button>
          )}
        </div>
      </div>
      <div className="grid gap-3">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
          <div>
            <Label htmlFor={`c-name-${category.slug}`}>Name</Label>
            <Input id={`c-name-${category.slug}`} className="mt-1" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor={`c-sort-${category.slug}`}>Position</Label>
            <Input id={`c-sort-${category.slug}`} className="mt-1" inputMode="numeric" value={sortOrder} onChange={(e) => setSortOrder(e.target.value.replace(/\D/g, ""))} />
          </div>
        </div>
        <div>
          <Label htmlFor={`c-blurb-${category.slug}`}>Short description</Label>
          <Textarea id={`c-blurb-${category.slug}`} className="mt-1" rows={2} value={blurb} maxLength={240} onChange={(e) => setBlurb(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            /category/{category.slug} · {productCount} product{productCount === 1 ? "" : "s"}
          </p>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={busy || productCount > 0}
              title={productCount > 0 ? "Move or delete this category's products first" : undefined}
              onClick={() => void remove()}
            >
              <Trash2 className="text-destructive" /> Delete
            </Button>
            <Button size="sm" disabled={busy || !dirty || !name.trim()} onClick={() => void update({ name: name.trim(), blurb: blurb.trim(), sort_order: Number(sortOrder) || 0 }, "Category saved")}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function CategoriesTab({ data }: { data: AdminData }) {
  const refresh = useRefresh();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const add = async () => {
    const slug = slugify(name);
    if (!name.trim() || !slug) {
      toast.error("Please enter a category name.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("categories").insert({ slug, name: name.trim(), sort_order: Math.max(0, ...data.categories.map((c) => c.sortOrder)) + 1 });
    setBusy(false);
    if (error) {
      toast.error(error.code === "23505" ? "A category with this name already exists." : "The category could not be added. Please try again.");
      return;
    }
    toast.success("Category added");
    setName("");
    await refresh();
  };

  return (
    <div>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void add();
        }}
      >
        <div className="min-w-0 flex-1 sm:max-w-sm">
          <Label htmlFor="new-category">New category</Label>
          <Input id="new-category" className="mt-1.5" placeholder="e.g. Seasonal Farm Products" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        </div>
        <Button type="submit" disabled={busy}>
          <Plus /> Add category
        </Button>
      </form>
      <ul className="mt-6 divide-y divide-border rounded-md border border-border bg-card">
        {data.categories.map((category) => (
          <CategoryRow key={category.slug} category={category} productCount={data.products.filter((p) => p.categorySlug === category.slug).length} />
        ))}
      </ul>
    </div>
  );
}

/* ---------- Brand, contact and homepage settings ---------- */

export function SettingsTab({ data }: { data: AdminData }) {
  const refresh = useRefresh();
  const [values, setValues] = useState<Record<string, string>>(data.settings);
  const [busy, setBusy] = useState(false);
  const groups = ["Brand", "Contact", "Homepage"] as const;
  const whatsapp = values["whatsappNumber"] ?? "";
  const whatsappInvalid = whatsapp.trim() !== "" && normalizeWhatsappNumber(whatsapp) === null;

  const save = async () => {
    if (whatsappInvalid) {
      toast.error("The WhatsApp number needs the country code and 8 to 15 digits, for example 919876543210.");
      return;
    }
    setBusy(true);
    const cleaned: Record<string, string> = {};
    for (const [key, value] of Object.entries(values)) if (value.trim()) cleaned[key] = key === "whatsappNumber" ? (normalizeWhatsappNumber(value) ?? "") : value.trim();
    const { error } = await supabase.from("site_settings").upsert({ key: "main", data: cleaned, updated_at: new Date().toISOString() }, { onConflict: "key" });
    setBusy(false);
    if (error) {
      toast.error("The settings could not be saved. Please try again.");
      return;
    }
    toast.success("Settings saved");
    await refresh();
  };

  return (
    <form
      className="grid gap-10"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <p className="text-sm text-muted-foreground">Leave a field empty to use the built-in text, shown in grey. Empty contact details stay hidden on the website.</p>

      <fieldset className="rounded-md border border-border bg-card p-5">
        <legend className="px-1 font-display text-2xl">Logo</legend>
        <div className="flex flex-wrap items-center gap-5">
          {values["logoUrl"] ? (
            <img src={values["logoUrl"]} alt="Current logo" className="h-14 w-auto max-w-[14rem] rounded-sm border border-border bg-background object-contain p-2" />
          ) : (
            <p className="text-sm text-muted-foreground">No logo uploaded. The brand name is shown as text.</p>
          )}
          <ImageUploadButton label={values["logoUrl"] ? "Replace logo" : "Upload logo"} onUploaded={(urls) => setValues((v) => ({ ...v, logoUrl: urls[0] ?? "" }))} />
          {values["logoUrl"] && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setValues((v) => ({ ...v, logoUrl: "" }))}>
              Remove logo
            </Button>
          )}
        </div>
      </fieldset>

      {groups.map((group) => (
        <fieldset key={group} className="rounded-md border border-border bg-card p-5">
          <legend className="px-1 font-display text-2xl">{group === "Brand" ? "Brand" : group === "Contact" ? "Contact details" : "Homepage content"}</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            {settingsFields
              .filter((f) => f.group === group)
              .map((f) => {
                const id = `s-${f.key}`;
                const common = {
                  id,
                  value: values[f.key] ?? "",
                  placeholder: defaultSettings[f.key] || "Not set",
                  onChange: (e: { target: { value: string } }) => setValues((v) => ({ ...v, [f.key]: e.target.value })),
                };
                return (
                  <div key={f.key} className={f.long ? "sm:col-span-2" : undefined}>
                    <Label htmlFor={id}>{f.label}</Label>
                    {f.long ? <Textarea {...common} className="mt-1.5" rows={f.key === "aboutBody" ? 8 : 3} /> : <Input {...common} className="mt-1.5" aria-invalid={f.key === "whatsappNumber" && whatsappInvalid} />}
                    {f.hint && <p className="mt-1 text-xs text-muted-foreground">{f.hint}</p>}
                    {f.key === "whatsappNumber" && whatsappInvalid && <p className="mt-1 text-xs text-destructive">Use the country code and digits only, for example 919876543210.</p>}
                  </div>
                );
              })}
          </div>
        </fieldset>
      ))}

      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" size="lg" disabled={busy} className="shadow-lg">
          {busy ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}

/* ---------- Policies ---------- */

export function PoliciesTab({ data }: { data: AdminData }) {
  const queryClient = useQueryClient();
  const [slug, setSlug] = useState<PolicySlug>("privacy-policy");
  const saved = data.policies[slug];
  const draft = policyDrafts[slug];
  const [edits, setEdits] = useState<Record<string, { title: string; body: string }>>({});
  const current = edits[slug] ?? { title: saved?.title ?? draft.title, body: saved?.body ?? draft.body };
  const [busy, setBusy] = useState(false);
  const open = (current.body.match(/\[\[/g) ?? []).length;

  const done = async (message: string) => {
    toast.success(message);
    setEdits((e) => {
      const next = { ...e };
      delete next[slug];
      return next;
    });
    await Promise.all([queryClient.invalidateQueries({ queryKey: adminQuery.queryKey }), queryClient.invalidateQueries({ queryKey: policyQuery(slug).queryKey })]);
  };

  const save = async () => {
    if (!current.title.trim() || !current.body.trim()) {
      toast.error("A policy needs a title and some text.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("policies").upsert({ slug, title: current.title.trim(), body: current.body.trim(), updated_at: new Date().toISOString() }, { onConflict: "slug" });
    setBusy(false);
    if (error) toast.error("The policy could not be saved. Please try again.");
    else await done("Policy saved. The “last updated” date is now today.");
  };

  const reset = async () => {
    setBusy(true);
    const { error } = await supabase.from("policies").delete().eq("slug", slug);
    setBusy(false);
    if (error) toast.error("The policy could not be reset. Please try again.");
    else await done("Policy reset to the original draft");
  };

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-[16rem_minmax(0,1fr)]">
        <div>
          <Label htmlFor="policy-pick">Policy</Label>
          <Select value={slug} onValueChange={(value) => setSlug(value as PolicySlug)}>
            <SelectTrigger id="policy-pick" className="mt-1.5">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {policyOrder.map((s) => (
                <SelectItem key={s} value={s}>
                  {policyDrafts[s].title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="policy-title">Page title</Label>
          <Input id="policy-title" className="mt-1.5" value={current.title} onChange={(e) => setEdits((x) => ({ ...x, [slug]: { ...current, title: e.target.value } }))} />
        </div>
      </div>
      <p className={open > 0 ? "rounded-md border border-amber/50 bg-secondary px-4 py-3 text-sm" : "text-sm text-muted-foreground"}>
        {open > 0
          ? `${open} decision${open === 1 ? "" : "s"} still to confirm. Replace each passage in [[double brackets]] with your actual terms; they stay highlighted on the website until you do.`
          : "No open decisions in this policy."}{" "}
        Start a line with ## for a heading and - for a bullet point. {"{{brand}}"} is replaced with your brand name.
      </p>
      <div>
        <Label htmlFor="policy-body">Policy text</Label>
        <Textarea id="policy-body" className="mt-1.5 font-mono text-sm leading-relaxed" rows={24} value={current.body} onChange={(e) => setEdits((x) => ({ ...x, [slug]: { ...current, body: e.target.value } }))} />
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        {saved && (
          <Button variant="outline" disabled={busy} onClick={() => void reset()}>
            Reset to original draft
          </Button>
        )}
        <Button disabled={busy} onClick={() => void save()}>
          {busy ? "Saving…" : "Save policy"}
        </Button>
      </div>
    </div>
  );
}
