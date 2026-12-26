import { Link } from "@tanstack/react-router";
import { ArrowUp, Facebook, Instagram, Youtube } from "lucide-react";

import { BrandLogo } from "@/components/site/brand-logo";
import { useCatalog } from "@/lib/catalog";

const link = "text-sm text-cream/75 transition-colors hover:text-gold";
const heading = "eyebrow text-gold";

export function Footer() {
  const { settings, categories } = useCatalog();
  const socials = [
    { href: settings.instagram, label: "Instagram", Icon: Instagram },
    { href: settings.facebook, label: "Facebook", Icon: Facebook },
    { href: settings.youtube, label: "YouTube", Icon: Youtube },
  ].filter((social) => social.href);

  return (
    <footer className="relative bg-forest text-cream">
      <div className="grain pointer-events-none absolute inset-0 opacity-40" aria-hidden />
      <div className="container-page relative pb-28 pt-16 lg:pb-10 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,3fr)] lg:gap-16">
          <div>
            <BrandLogo tone="light" />
            <p className="mt-6 font-display text-3xl leading-[1.1] text-cream sm:text-4xl">{settings.tagline}</p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/70">{settings.description}</p>
            {socials.length > 0 && (
              <ul className="mt-6 flex gap-3">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex size-10 items-center justify-center rounded-full border border-cream/25 text-cream transition-colors hover:border-gold hover:text-gold">
                      <Icon className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            <nav aria-label="Quick links">
              <h2 className={heading}>Quick Links</h2>
              <ul className="mt-5 space-y-3">
                <li><Link to="/" className={link}>Home</Link></li>
                <li><Link to="/shop" className={link}>Shop</Link></li>
                <li><Link to="/about" className={link}>About Us</Link></li>
                <li><Link to="/philosophy" className={link}>Our Farming Philosophy</Link></li>
                <li><Link to="/contact" className={link}>Contact</Link></li>
                <li><Link to="/faq" className={link}>FAQ</Link></li>
              </ul>
            </nav>
            <nav aria-label="Product categories">
              <h2 className={heading}>Product Categories</h2>
              <ul className="mt-5 space-y-3">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <Link to="/category/$slug" params={{ slug: category.slug }} className={link}>
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Customer support">
              <h2 className={heading}>Customer Support</h2>
              <ul className="mt-5 space-y-3">
                <li><Link to="/contact" className={link}>Contact Us</Link></li>
                <li><Link to="/order-review" className={link}>WhatsApp Orders</Link></li>
                <li><Link to="/shipping-policy" className={link}>Shipping Information</Link></li>
                <li><Link to="/return-policy" className={link}>Returns &amp; Refunds</Link></li>
                <li><Link to="/faq" className={link}>FAQ</Link></li>
              </ul>
            </nav>
            <nav aria-label="Legal policies">
              <h2 className={heading}>Legal Policies</h2>
              <ul className="mt-5 space-y-3">
                <li><Link to="/privacy-policy" className={link}>Privacy Policy</Link></li>
                <li><Link to="/return-policy" className={link}>Return Policy</Link></li>
                <li><Link to="/refund-policy" className={link}>Refund Policy</Link></li>
                <li><Link to="/shipping-policy" className={link}>Shipping and Delivery Policy</Link></li>
                <li><Link to="/terms-and-conditions" className={link}>Terms and Conditions</Link></li>
                <li><Link to="/terms-of-use" className={link}>Terms of Use</Link></li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-cream/15 pt-6 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/admin" className="transition-colors hover:text-gold">
              Store admin
            </Link>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="inline-flex items-center gap-2 font-bold uppercase tracking-[0.18em] text-cream transition-colors hover:text-gold">
              Back to top <ArrowUp className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
