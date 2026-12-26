import { BrandMark } from "@/components/site/icons";
import { useCatalog } from "@/lib/catalog";
import { cn } from "@/lib/utils";

/** The uploaded logo when there is one, otherwise the brand name set in type. */
export function BrandLogo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const { settings } = useCatalog();
  if (settings.logoUrl) {
    return <img src={settings.logoUrl} alt={settings.brandName} className={cn("h-9 w-auto max-w-[11rem] object-contain", className)} />;
  }
  return (
    <span className={cn("inline-flex items-center gap-2", tone === "light" ? "text-cream" : "text-forest", className)}>
      <BrandMark className={cn("size-6 shrink-0", tone === "light" ? "text-gold" : "text-forest")} />
      <span className="font-display text-[1.7rem] font-semibold leading-none tracking-tight">{settings.brandName}</span>
    </span>
  );
}
