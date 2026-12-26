/** Shared button looks, so every call to action reads as one family. */
const base =
  "inline-flex items-center justify-center gap-2.5 rounded-sm text-[0.7rem] font-bold uppercase tracking-[0.18em] transition-[background-color,color,border-color,filter] duration-300 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

export const btn = {
  primary: `${base} h-12 px-7 bg-forest text-cream hover:bg-forest-deep`,
  outline: `${base} h-12 px-7 border border-forest/35 text-forest hover:border-forest hover:bg-forest hover:text-cream`,
  light: `${base} h-12 px-7 bg-cream text-forest hover:bg-ivory`,
  lightOutline: `${base} h-12 px-7 border border-cream/40 text-cream hover:bg-cream hover:text-forest`,
  whatsapp: `${base} h-12 px-7 bg-whatsapp text-ivory hover:brightness-90`,
  small: `${base} h-10 px-4 bg-forest text-cream hover:bg-forest-deep`,
  smallOutline: `${base} h-10 px-4 border border-forest/35 text-forest hover:bg-forest hover:text-cream`,
};

export const textLink =
  "inline-flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-forest underline decoration-gold decoration-1 underline-offset-[6px] transition-colors hover:text-amber";

export const field =
  "h-12 w-full rounded-sm border border-input bg-ivory px-4 text-sm text-foreground placeholder:text-muted-foreground/70 focus-visible:border-forest focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-olive/30";
