import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const line = (props: IconProps) => ({
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...props,
});

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.82 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.17 8.17 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24Zm-3.5 4.4c-.17 0-.43.06-.66.31-.22.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.11-.22-.17-.47-.3-.25-.12-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23a7.5 7.5 0 0 1-1.38-1.72c-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.49Z" />
    </svg>
  );
}

/** Brand mark: a single grain with a leaf vein. */
export function BrandMark(props: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden {...props}>
      <path d="M16 3c6 5 8.5 10 8.5 15.2A8.5 8.5 0 0 1 16 27a8.5 8.5 0 0 1-8.5-8.8C7.5 13 10 8 16 3Z" fill="currentColor" />
      <path d="M16 9v20M16 15l-3.6-3M16 15l3.6-3M16 20.500l-4.4-3.500M16 20.500l4.4-3.5" stroke="var(--cream)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/** Sprout held by soil: honest farm sourcing. */
export function IconSourcing(props: IconProps) {
  return (
    <svg {...line(props)}>
      <path d="M24 40V20" />
      <path d="M24 26c-8 0-12-4-12-11 8 0 12 4 12 11Z" />
      <path d="M24 21c0-7 4-11 11-11 0 7-4 11-11 11Z" />
      <path d="M8 40c5-3 10-4 16-4s11 1 16 4" />
    </svg>
  );
}

/** Stone hand mill: traditional processing. */
export function IconTradition(props: IconProps) {
  return (
    <svg {...line(props)}>
      <ellipse cx="24" cy="18" rx="15" ry="5" />
      <path d="M9 18v6c0 2.8 6.7 5 15 5s15-2.2 15-5v-6" />
      <path d="M7 31c0 3.3 7.6 6 17 6s17-2.7 17-6v-3" />
      <path d="M7 28v3" />
      <path d="M31 16.500V7" />
      <ellipse cx="24" cy="18" rx="3" ry="1" />
    </svg>
  );
}

/** Leaf with a clean tick: residue-free product focus. */
export function IconResidueFree(props: IconProps) {
  return (
    <svg {...line(props)}>
      <path d="M10 38C8 22 16 10 38 9c1 20-9 30-24 28" />
      <path d="M10 38c5-10 11-16 20-21" />
      <path d="M19 27.500l3.5 3.5 7-8" />
    </svg>
  );
}

/** Drop falling from a wooden press: cold-pressed oils. */
export function IconColdPress(props: IconProps) {
  return (
    <svg {...line(props)}>
      <path d="M14 8h20M18 8v8a6 6 0 0 0 12 0V8" />
      <path d="M24 24c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11Z" />
      <path d="M21.5 36a3 3 0 0 0 2.5 2" />
    </svg>
  );
}

/** Winnowing tray with grains: minimal processing. */
export function IconMinimal(props: IconProps) {
  return (
    <svg {...line(props)}>
      <path d="M6 22h36l-5 14a4 4 0 0 1-3.8 2.700H14.800A4 4 0 0 1 11 36L6 22Z" />
      <path d="M17 13l1.5 3M24 10v5M31 13l-1.5 3" />
      <path d="M14 28h20M16 33h16" />
    </svg>
  );
}

/** Hand-picked ear of grain: selective produce. */
export function IconSelective(props: IconProps) {
  return (
    <svg {...line(props)}>
      <path d="M24 42V14" />
      <path d="M24 14c-2-3-2-6 0-9 2 3 2 6 0 9Z" />
      <path d="M24 22c-4 0-7-2-8-6 4 0 7 2 8 6ZM24 22c4 0 7-2 8-6-4 0-7 2-8 6Z" />
      <path d="M24 31c-4 0-7-2-8-6 4 0 7 2 8 6ZM24 31c4 0 7-2 8-6-4 0-7 2-8 6Z" />
    </svg>
  );
}

/** Open jar you can see through: transparency. */
export function IconTransparency(props: IconProps) {
  return (
    <svg {...line(props)}>
      <path d="M15 8h18v5H15z" />
      <path d="M14 13h20c2 2 3 4 3 7v16a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V20c0-3 1-5 3-7Z" />
      <path d="M17 27c2.5-3 4.8-4.5 7-4.500s4.5 1.5 7 4.500c-2.5 3-4.8 4.5-7 4.500S19.5 30 17 27Z" />
      <circle cx="24" cy="27" r="1.6" />
    </svg>
  );
}

/** Two hands meeting over a seed: honest sourcing relationships. */
export function IconHonest(props: IconProps) {
  return (
    <svg {...line(props)}>
      <path d="M6 30c4-5 8-7 12-6l6 2c2 .600 2 3 0 3.500L18 31" />
      <path d="M24 29.500l10-4c2.5-1 4.5 1.5 2.5 3.500C32 33.5 27 37 21 37H6" />
      <path d="M26 17c0-4 2.5-7 6-9 1.5 4 0 8-3 10" />
      <path d="M26 17c-1-3-3.5-5-7-5.5 0 3.5 2 6.5 5.5 7.5" />
    </svg>
  );
}
