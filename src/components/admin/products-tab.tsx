import { useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { adminQuery, slugify, type AdminData } from "@/components/admin/data";
import { ImageUploadButton } from "@/components/admin/image-upload";
import { SmartImage } from "@/components/site/smart-image";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { catalogQuery, type Product } from "@/lib/catalog";
import { productImage } from "@/lib/product-images";
import { cn } from "@/lib/utils";

type VariantDraft = { size: string; price: string; available: boolean };
type Draft = {
  id: string | null;
  name: string;
  slug: string;
  slugTouched: boolean;
  categorySlug: string;
  description: string;
  processing: string;
  storage: string;
  keywords: string;
  variants: VariantDraft[];
  images: string[];
  featured: boolean;
  sortOrder: string;
  status: string;
};

const emptyDraft = (data: AdminData): Draft => ({
  id: null,
  name: "",
  slug: "",
  slugTouched: false,
  categorySlug: data.categories[0]?.slug ?? "",
  description: "",
  processing: "",
  storage: "",
  keywords: "",
  variants: [{ size: "", price: "", available: true }],
  images: [],
  featured: false,
  sortOrder: String(Math.max(0, ...data.products.map((p) => p.sortOrder)) + 1),
  status: "active",
});

const toDraft = (product: Product): Draft => ({
  id: product.id,
  name: product.name,
  slug: product.slug,
  slugTouched: true,
  categorySlug: product.categorySlug,
  description: product.description,
  processing: product.processing ?? "",
  storage: product.storage ?? "",
  keywords: product.altNames.join(", "),
  variants: product.variants.map((v) => ({ size: v.size, price: v.price === null ? "" : String(v.price), available: v.available })),
  images: product.images,
  featured: product.featured,
  sortOrder: String(product.sortOrder),
  status: product.status,
});

/** Returns an error sentence, or null when the draft can be saved. */
export function validateDraft(draft: Draft): string | null {
  if (!draft.name.trim()) return "Please enter a product name.";
  if (draft.name.trim().length > 140) return "The product name is too long.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(draft.slug)) return "The web address can only use lowercase letters, numbers and hyphens.";
  if (!draft.categorySlug) return "Please choose a category.";
  const sizes = draft.variants.map((v) => v.size.trim()).filter(Boolean);
  if (sizes.length === 0) return "Add at least one pack size.";
  if (new Set(sizes.map((s) => s.toLowerCase())).size !== sizes.length) return "Each pack size can only be listed once.";
  for (const variant of draft.variants) {
    if (variant.price.trim() && !(Number(variant.price) > 0)) return `The price for ${variant.size || "a pack size"} must be a number above zero, or left blank.`;
  }
  return null;
}

export function ProductsTab({ data }: { data: AdminData }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: adminQuery.queryKey }), queryClient.invalidateQueries({ queryKey: catalogQuery.queryKey })]);
  const categoryName = (slug: string) => data.categories.find((c) => c.slug === slug)?.name ?? slug;
  const patch = (changes: Partial<Draft>) => setDraft((current) => (current ? { ...current, ...changes } : current));
  const patchVariant = (index: number, changes: Partial<VariantDraft>) =>
    setDraft((current) => (current ? { ...current, variants: current.variants.map((v, i) => (i === index ? { ...v, ...changes } : v)) } : current));

  const save = async () => {
    if (!draft) return;
    const problem = validateDraft(draft);
    if (problem) {
      toast.error(problem);
      return;
    }
    setSaving(true);
    const row = {
      name: draft.name.trim(),
      slug: draft.slug,
      category_slug: draft.categorySlug,
      description: draft.description.trim(),
      processing: draft.processing.trim() || null,
      storage: draft.storage.trim() || null,
      alt_names: draft.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
      variants: draft.variants
        .filter((v) => v.size.trim())
        .map((v) => ({ size: v.size.trim(), price: v.price.trim() ? Number(v.price) : null, available: v.available })) as NonNullable<Json>,
      images: draft.images,
      featured: draft.featured,
      sort_order: Number.isFinite(Number(draft.sortOrder)) ? Math.round(Number(draft.sortOrder)) : 0,
      status: draft.status,
      updated_at: new Date().toISOString(),
    };
    const { error } = draft.id ? await supabase.from("products").update(row).eq("id", draft.id) : await supabase.from("products").insert(row);
    setSaving(false);
    if (error) {
      toast.error(error.code === "23505" ? "Another product already uses this web address. Please change it." : "The product could not be saved. Please try again.");
      return;
    }
    toast.success(draft.id ? "Product updated" : "Product added");
    setDraft(null);
    await refresh();
  };

  const quickUpdate = async (product: Product, changes: { status?: string; featured?: boolean }, message: string) => {
    const { error } = await supabase
      .from("products")
      .update({ ...changes, updated_at: new Date().toISOString() })
      .eq("id", product.id);
    if (error) toast.error("The change could not be saved. Please try again.");
    else toast.success(message);
    await refresh();
  };

  const remove = async () => {
    if (!toDelete) return;
    const { error } = await supabase.from("products").delete().eq("id", toDelete.id);
    if (error) toast.error("The product could not be deleted. Please try again.");
    else toast.success("Product deleted");
    setToDelete(null);
    await refresh();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {data.products.length} products · {data.products.filter((p) => p.status !== "active").length} archived
        </p>
        <Button onClick={() => setDraft(emptyDraft(data))} disabled={data.categories.length === 0}>
          <Plus /> Add product
        </Button>
      </div>

      <ul className="mt-5 divide-y divide-border rounded-md border border-border bg-card">
        {data.products.map((product) => (
          <li key={product.id} className={cn("grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]", product.status !== "active" && "bg-muted/60")}>
            <SmartImage src={productImage(product)} alt="" className="size-14 rounded-sm" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">
                {product.name}
                {product.status !== "active" && <span className="ml-2 rounded-sm bg-secondary px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-brown">Archived</span>}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {categoryName(product.categorySlug)} ·{" "}
                {product.variants.map((v) => `${v.size}${v.price !== null ? ` ₹${v.price}` : ""}${v.available ? "" : " (off)"}`).join(", ") || "No pack sizes"}
              </p>
            </div>
            <div className="col-span-2 flex flex-wrap gap-1.5 sm:col-span-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={product.featured ? `Remove ${product.name} from featured` : `Feature ${product.name}`}
                aria-pressed={product.featured}
                onClick={() => void quickUpdate(product, { featured: !product.featured }, product.featured ? "Removed from featured" : "Marked as featured")}
              >
                <Star className={cn(product.featured && "fill-amber text-amber")} />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDraft(toDraft(product))}>
                <Pencil /> Edit
              </Button>
              {product.status === "active" ? (
                <Button variant="outline" size="sm" onClick={() => void quickUpdate(product, { status: "archived" }, "Product archived and hidden from the store")}>
                  <Archive /> Archive
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={() => void quickUpdate(product, { status: "active" }, "Product restored to the store")}>
                  <ArchiveRestore /> Restore
                </Button>
              )}
              <Button variant="ghost" size="icon-sm" aria-label={`Delete ${product.name}`} onClick={() => setToDelete(product)}>
                <Trash2 className="text-destructive" />
              </Button>
            </div>
          </li>
        ))}
        {data.products.length === 0 && <li className="p-8 text-center text-sm text-muted-foreground">No products yet. Add your first product.</li>}
      </ul>

      <Dialog open={draft !== null} onOpenChange={(open) => !open && !saving && setDraft(null)}>
        <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-3xl font-medium">{draft?.id ? "Edit product" : "Add product"}</DialogTitle>
            <DialogDescription>Leave a price blank to show “Price on WhatsApp”.</DialogDescription>
          </DialogHeader>
          {draft && (
            <form
              className="grid gap-5"
              onSubmit={(event) => {
                event.preventDefault();
                void save();
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="p-name">Product name</Label>
                  <Input id="p-name" className="mt-1.5" value={draft.name} maxLength={140} onChange={(e) => patch({ name: e.target.value, ...(draft.slugTouched ? {} : { slug: slugify(e.target.value) }) })} />
                </div>
                <div>
                  <Label htmlFor="p-slug">Web address</Label>
                  <Input id="p-slug" className="mt-1.5" value={draft.slug} onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"), slugTouched: true })} />
                  <p className="mt-1 text-xs text-muted-foreground">/product/{draft.slug || "…"}</p>
                </div>
                <div>
                  <Label htmlFor="p-category">Category</Label>
                  <Select value={draft.categorySlug} onValueChange={(value) => patch({ categorySlug: value })}>
                    <SelectTrigger id="p-category" className="mt-1.5">
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {data.categories.map((c) => (
                        <SelectItem key={c.slug} value={c.slug}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <fieldset className="rounded-md border border-border p-4">
                <legend className="px-1 text-sm font-semibold">Pack sizes and prices</legend>
                <div className="grid gap-3">
                  {draft.variants.map((variant, index) => (
                    <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_auto] items-end gap-3">
                      <div>
                        <Label htmlFor={`v-size-${index}`} className="text-xs">
                          Pack size
                        </Label>
                        <Input id={`v-size-${index}`} className="mt-1" placeholder="e.g. 1 kg" value={variant.size} onChange={(e) => patchVariant(index, { size: e.target.value })} />
                      </div>
                      <div>
                        <Label htmlFor={`v-price-${index}`} className="text-xs">
                          Price (₹)
                        </Label>
                        <Input id={`v-price-${index}`} className="mt-1" inputMode="decimal" placeholder="Blank = on WhatsApp" value={variant.price} onChange={(e) => patchVariant(index, { price: e.target.value.replace(/[^\d.]/g, "") })} />
                      </div>
                      <label className="flex h-9 items-center gap-2 text-xs font-medium">
                        <Switch checked={variant.available} onCheckedChange={(checked) => patchVariant(index, { available: checked })} aria-label={`${variant.size || "Pack size"} available`} />
                        <span className="hidden sm:inline">Available</span>
                      </label>
                      <Button type="button" variant="ghost" size="icon" aria-label="Remove pack size" disabled={draft.variants.length === 1} onClick={() => patch({ variants: draft.variants.filter((_, i) => i !== index) })}>
                        <X />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => patch({ variants: [...draft.variants, { size: "", price: "", available: true }] })}>
                  <Plus /> Add pack size
                </Button>
              </fieldset>

              <fieldset className="rounded-md border border-border p-4">
                <legend className="px-1 text-sm font-semibold">Photographs</legend>
                <p className="text-xs text-muted-foreground">The first photograph is the main one. Without any, the temporary ingredient picture is shown. Any shape works; photos are fitted automatically.</p>
                {draft.images.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-3">
                    {draft.images.map((image, index) => (
                      <li key={image} className="relative">
                        <SmartImage src={image} alt={`Photograph ${index + 1}`} className={cn("size-24 rounded-sm border-2", index === 0 ? "border-amber" : "border-transparent")} />
                        <div className="mt-1 flex justify-between gap-1">
                          <button type="button" className="text-[0.65rem] font-semibold text-forest underline disabled:no-underline disabled:opacity-50" disabled={index === 0} onClick={() => patch({ images: [image, ...draft.images.filter((i) => i !== image)] })}>
                            {index === 0 ? "Main" : "Make main"}
                          </button>
                          <button type="button" className="text-[0.65rem] font-semibold text-destructive underline" onClick={() => patch({ images: draft.images.filter((i) => i !== image) })}>
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-4">
                  <ImageUploadButton multiple label="Upload photographs" onUploaded={(urls) => setDraft((current) => (current ? { ...current, images: [...current.images, ...urls] } : current))} />
                </div>
              </fieldset>

              <div>
                <Label htmlFor="p-description">Description</Label>
                <Textarea id="p-description" className="mt-1.5" rows={3} value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="p-processing">Processing details</Label>
                  <Textarea id="p-processing" className="mt-1.5" rows={3} value={draft.processing} onChange={(e) => patch({ processing: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="p-storage">Storage information</Label>
                  <Textarea id="p-storage" className="mt-1.5" rows={3} value={draft.storage} onChange={(e) => patch({ storage: e.target.value })} />
                </div>
              </div>
              <div>
                <Label htmlFor="p-keywords">Search keywords</Label>
                <Input id="p-keywords" className="mt-1.5" placeholder="moong, green gram" value={draft.keywords} onChange={(e) => patch({ keywords: e.target.value })} />
                <p className="mt-1 text-xs text-muted-foreground">Other names customers might search for, separated by commas.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="flex items-center gap-3 text-sm font-medium">
                  <Switch checked={draft.featured} onCheckedChange={(checked) => patch({ featured: checked })} /> Featured on homepage
                </label>
                <label className="flex items-center gap-3 text-sm font-medium">
                  <Switch checked={draft.status === "active"} onCheckedChange={(checked) => patch({ status: checked ? "active" : "archived" })} /> Shown in store
                </label>
                <div>
                  <Label htmlFor="p-sort">Position in lists</Label>
                  <Input id="p-sort" className="mt-1.5" inputMode="numeric" value={draft.sortOrder} onChange={(e) => patch({ sortOrder: e.target.value.replace(/[^\d]/g, "") })} />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDraft(null)} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving…" : draft.id ? "Save changes" : "Add product"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>This permanently removes the product. To hide it but keep its details, archive it instead.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => void remove()}>
              Delete product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
