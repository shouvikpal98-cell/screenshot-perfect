import { useEffect, useRef, useState } from "react";

import { SmartImage } from "@/components/site/smart-image";
import { storyStages } from "@/content/story";
import { cn } from "@/lib/utils";

/**
 * "From Soil to Your Kitchen": the page scrolls normally. On large screens a framed picture
 * stays in view and cross-fades as each stage passes the middle of the screen.
 */
export function StorySection() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset["index"] ?? 0));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    for (const node of refs.current) if (node) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const progress = storyStages.length > 1 ? active / (storyStages.length - 1) : 1;

  return (
    <section id="story" className="relative bg-forest-deep text-cream">
      <div className="grain pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="container-page relative py-20 lg:py-28">
        <div className="max-w-2xl">
          <p className="eyebrow text-gold">The journey</p>
          <h2 className="mt-4 text-4xl text-cream sm:text-5xl lg:text-6xl">
            From Soil <span className="italic text-gold">to Your Kitchen</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-cream/75">Five unhurried stages, each one handled with care before the next begins.</p>
        </div>

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
          {/* Sticky picture frame (large screens) */}
          <div className="hidden lg:block">
            <div className="sticky top-28 [perspective:1600px]">
              <div className="relative mx-auto aspect-[4/5] max-h-[72vh] w-full max-w-md">
                <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-full border border-gold/50" aria-hidden />
                {storyStages.map((stage, index) => (
                  <div
                    key={stage.title}
                    aria-hidden={index !== active}
                    className={cn(
                      "absolute inset-0 overflow-hidden rounded-t-full shadow-lift transition-[opacity,transform] duration-[900ms] ease-out",
                      index === active ? "opacity-100 [transform:none]" : "opacity-0 [transform:translate3d(0,18px,0)_scale(0.97)]",
                    )}
                  >
                    <SmartImage src={stage.image} alt={stage.alt} className="size-full bg-forest" sizes="(min-width: 1024px) 28rem, 0px" />
                  </div>
                ))}
                <p className="absolute -bottom-10 left-0 font-display text-2xl text-gold" aria-hidden>
                  0{active + 1} <span className="text-cream/40">/ 0{storyStages.length}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Connected path of stages */}
          <ol className="relative">
            <span className="absolute bottom-6 left-[1.15rem] top-6 w-px bg-cream/15" aria-hidden />
            <span
              className="absolute left-[1.15rem] top-6 w-px origin-top bg-gold transition-transform duration-700 ease-out"
              style={{ height: "calc(100% - 3rem)", transform: `scaleY(${progress})` }}
              aria-hidden
            />
            {storyStages.map((stage, index) => (
              <li
                key={stage.title}
                ref={(node) => {
                  refs.current[index] = node;
                }}
                data-index={index}
                className="relative pb-14 pl-16 last:pb-0 lg:flex lg:min-h-[52vh] lg:flex-col lg:justify-center lg:pb-0"
              >
                <span
                  className={cn(
                    "absolute left-0 top-0 flex size-[2.35rem] items-center justify-center rounded-full border font-display text-lg transition-colors duration-500 lg:top-1/2 lg:-translate-y-1/2",
                    index <= active ? "border-gold bg-gold text-forest-deep" : "border-cream/30 bg-forest-deep text-cream/70",
                  )}
                  aria-hidden
                >
                  {index + 1}
                </span>
                <div className={cn("transition-opacity duration-700", index === active ? "opacity-100" : "lg:opacity-45")}>
                  <SmartImage src={stage.image} alt={stage.alt} className="mb-6 aspect-[4/3] rounded-sm bg-forest lg:hidden" sizes="(min-width: 1024px) 0px, 90vw" />
                  <p className="eyebrow text-gold">Stage {index + 1}</p>
                  <h3 className="mt-3 text-3xl text-cream sm:text-4xl">{stage.title}</h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-cream/75">{stage.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
