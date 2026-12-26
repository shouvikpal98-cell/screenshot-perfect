import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";

import groundnutOil from "@/assets/groundnut-oil.webp";
import heroImage from "@/assets/hero.webp";
import jaggeryBlock from "@/assets/jaggery-block.webp";
import { btn } from "@/components/site/styles";
import { useCatalog } from "@/lib/catalog";
import { cn } from "@/lib/utils";

/** Splits "A. B. C." into its sentences so each can sit on its own line. */
function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]*/g) ?? [text]).map((part) => part.trim()).filter(Boolean);
}

export function Hero() {
  const { settings, products, categories } = useCatalog();
  const stage = useRef<HTMLDivElement>(null);
  const lines = sentences(settings.heroHeadline);

  // Gentle depth: layers drift a few pixels with the pointer and the scroll position.
  // Skipped entirely for touch devices and for visitors who prefer reduced motion.
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (still) return;
    let frame = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      frame = 0;
      node.style.setProperty("--px", px.toFixed(3));
      node.style.setProperty("--py", py.toFixed(3));
      node.style.setProperty("--sy", Math.min(window.scrollY, 900).toFixed(0));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(apply);
    };
    const onPointer = (event: PointerEvent) => {
      px = event.clientX / window.innerWidth - 0.5;
      py = event.clientY / window.innerHeight - 0.5;
      schedule();
    };
    window.addEventListener("scroll", schedule, { passive: true });
    if (fine) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pointermove", onPointer);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const withProducts = categories.filter((c) => products.some((p) => p.categorySlug === c.slug)).length;

  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="grain pointer-events-none absolute inset-0" aria-hidden />
      {/* Farmland contours and a low sun */}
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] w-full text-olive/25" viewBox="0 0 1440 600" preserveAspectRatio="none" fill="none" aria-hidden>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M-20 ${250 + i * 52} C 260 ${150 + i * 46}, 520 ${330 + i * 40}, 800 ${240 + i * 50} S 1250 ${170 + i * 58}, 1470 ${260 + i * 46}`} stroke="currentColor" strokeWidth="1" />
        ))}
      </svg>
      <div className="pointer-events-none absolute -right-24 -top-32 size-[34rem] rounded-full bg-radial from-gold/45 via-gold/10 to-transparent blur-2xl" aria-hidden />

      <div className="container-page relative grid items-center gap-12 pb-16 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:pb-28 lg:pt-20">
        <div className="max-w-2xl">
          <p className="rise-in eyebrow flex items-center gap-3 text-olive">
            <span className="h-px w-10 bg-olive/60" aria-hidden /> Farm to kitchen essentials
          </p>
          <h1 className="mt-6 text-[2.7rem] leading-[0.98] text-forest sm:text-6xl lg:text-[4.4rem] xl:text-[5.2rem]">
            {lines.map((line, index) => (
              <span key={index} className={cn("rise-in block", index === 1 && "italic text-amber")} style={{ "--delay": `${120 + index * 110}ms` } as React.CSSProperties}>
                {line}
              </span>
            ))}
          </h1>
          <p className="rise-in mt-7 max-w-xl text-base leading-relaxed text-foreground/80 sm:text-lg" style={{ "--delay": "480ms" } as React.CSSProperties}>
            {settings.heroText}
          </p>
          <div className="rise-in mt-9 flex flex-wrap gap-3" style={{ "--delay": "580ms" } as React.CSSProperties}>
            <Link to="/shop" className={btn.primary}>
              Explore Products <ArrowRight />
            </Link>
            <Link to="/about" className={btn.outline}>
              Discover Our Story
            </Link>
          </div>
          <dl className="rise-in mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-forest/15 pt-6" style={{ "--delay": "700ms" } as React.CSSProperties}>
            {[
              { value: String(products.length), label: "Farm-sourced staples" },
              { value: String(withProducts), label: "Product families" },
              { value: "1", label: "WhatsApp message to order" },
            ].map((fact) => (
              <div key={fact.label}>
                <dt className="sr-only">{fact.label}</dt>
                <dd>
                  <span className="font-display text-4xl text-forest">{fact.value}</span>
                  <span className="mt-1 block text-[0.7rem] font-medium leading-snug text-foreground/65">{fact.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Layered still life */}
        <div ref={stage} className="relative mx-auto w-full max-w-[26rem] [perspective:1400px] sm:max-w-[30rem] lg:max-w-none lg:pl-6" style={{ "--px": 0, "--py": 0, "--sy": 0 } as React.CSSProperties}>
          <div
            className="rise-in relative mx-auto aspect-[4/5] w-[86%] lg:w-[80%]"
            style={{ "--delay": "200ms", transform: "rotateY(calc(var(--px) * -5deg)) rotateX(calc(var(--py) * 4deg)) translate3d(0, calc(var(--sy) * 0.05px), 0)", transition: "transform 0.5s cubic-bezier(.2,.7,.2,1)" } as React.CSSProperties}
          >
            <div className="absolute -inset-3 rounded-t-full border border-gold/60" aria-hidden />
            <div className="absolute inset-0 overflow-hidden rounded-t-full shadow-lift">
              <img
                src={heroImage}
                alt="A bowl of mung dal with wheat, millet, a bottle of cold-pressed oil, jaggery blocks and sugarcane in warm sunlight"
                width={1152}
                height={1440}
                fetchPriority="high"
                decoding="sync"
                className="size-full scale-[1.06] object-cover"
                style={{ transform: "scale(1.08) translate3d(calc(var(--px) * 10px), calc(var(--py) * 8px), 0)", transition: "transform 0.6s cubic-bezier(.2,.7,.2,1)" }}
              />
            </div>
          </div>

          <div
            className="absolute bottom-[6%] left-0 w-[34%] lg:left-2"
            style={{ transform: "translate3d(calc(var(--px) * -26px), calc(var(--py) * -18px + var(--sy) * -0.08px), 0)", transition: "transform 0.7s cubic-bezier(.2,.7,.2,1)" }}
          >
            <figure className="rise-in float-slow overflow-hidden rounded-sm bg-ivory p-1.5 shadow-lift" style={{ "--delay": "520ms" } as React.CSSProperties}>
              <img src={groundnutOil} alt="A bottle of cold-pressed groundnut oil with peanuts" width={880} height={880} loading="eager" className="aspect-square w-full object-cover" />
              <figcaption className="eyebrow px-1.5 pb-1 pt-2 text-[0.55rem] text-forest sm:text-[0.6rem]">Lakdi Ghana oils</figcaption>
            </figure>
          </div>

          <div
            className="absolute right-0 top-[7%] w-[27%] lg:right-1"
            style={{ transform: "translate3d(calc(var(--px) * 34px), calc(var(--py) * 22px + var(--sy) * -0.14px), 0)", transition: "transform 0.8s cubic-bezier(.2,.7,.2,1)" }}
          >
            <div className="rise-in float-slower overflow-hidden rounded-full border-4 border-ivory shadow-lift" style={{ "--delay": "680ms" } as React.CSSProperties}>
              <img src={jaggeryBlock} alt="A block of natural jaggery" width={880} height={880} loading="eager" className="aspect-square w-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
