import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Fragment, type ReactNode } from "react";

export type Crumb = { label: string; to?: "/" | "/shop" | "/categories"; categorySlug?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {items.map((item, index) => (
          <Fragment key={`${item.label}-${index}`}>
            {index > 0 && <ChevronRight className="size-3 shrink-0" aria-hidden />}
            <li className="min-w-0">
              {item.categorySlug ? (
                <Link to="/category/$slug" params={{ slug: item.categorySlug }} className="transition-colors hover:text-amber">
                  {item.label}
                </Link>
              ) : item.to ? (
                <Link to={item.to} className="transition-colors hover:text-amber">
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-forest">
                  {item.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({ crumbs, eyebrow, title, text, children }: { crumbs: Crumb[]; eyebrow?: string; title: ReactNode; text?: string; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden bg-cream">
      <div className="grain pointer-events-none absolute inset-0" aria-hidden />
      <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full text-olive/20" viewBox="0 0 1440 300" preserveAspectRatio="none" fill="none" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M-20 ${150 + i * 44} C 300 ${70 + i * 40}, 620 ${230 + i * 30}, 900 ${150 + i * 42} S 1300 ${90 + i * 48}, 1470 ${170 + i * 40}`} stroke="currentColor" />
        ))}
      </svg>
      <div className="container-page relative pb-12 pt-8 lg:pb-16 lg:pt-10">
        <Breadcrumbs items={crumbs} />
        {eyebrow && <p className="eyebrow mt-9 text-olive">{eyebrow}</p>}
        <h1 className="mt-4 max-w-3xl text-[2.5rem] text-forest sm:text-5xl lg:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-base leading-relaxed text-foreground/75 sm:text-lg">{text}</p>}
        {children}
      </div>
    </header>
  );
}
