import { Minus, Plus } from "lucide-react";

import { MAX_QUANTITY } from "@/lib/cart";
import { cn } from "@/lib/utils";

type QuantitySelectorProps = {
  value: number;
  onChange: (value: number) => void;
  /** Name of the thing being counted, for screen readers. */
  label: string;
  /** Lowest value the minus button can reach. 0 lets the caller remove the line. */
  min?: number;
  size?: "sm" | "md";
  className?: string;
};

export function QuantitySelector({ value, onChange, label, min = 1, size = "md", className }: QuantitySelectorProps) {
  const button = cn(
    "flex shrink-0 items-center justify-center text-forest transition-colors hover:bg-sand disabled:opacity-35 disabled:hover:bg-transparent",
    size === "sm" ? "size-9" : "size-11",
  );
  return (
    <div role="group" aria-label={`Quantity for ${label}`} className={cn("inline-flex items-center rounded-sm border border-input bg-ivory", className)}>
      <button type="button" className={button} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="size-3.5" />
      </button>
      <span aria-live="polite" className={cn("text-center text-sm font-semibold tabular-nums", size === "sm" ? "w-7" : "w-9")}>
        {value}
      </span>
      <button type="button" className={button} onClick={() => onChange(value + 1)} disabled={value >= MAX_QUANTITY} aria-label="Increase quantity">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
