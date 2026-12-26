import { useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { CartDrawer } from "@/components/site/cart-drawer";
import { FloatingWhatsApp, MobileBottomNav, QuickRail, ScrollToTop } from "@/components/site/floating";
import { Footer } from "@/components/site/footer";
import { AnnouncementBar, Header } from "@/components/site/header";
import { SearchDialog } from "@/components/site/search-dialog";
import { SiteUiProvider } from "@/components/site/ui-context";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/lib/cart";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <>
        {children}
        <Toaster position="top-center" />
      </>
    );
  }

  return (
    <CartProvider>
      <SiteUiProvider>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-forest focus:px-4 focus:py-3 focus:text-sm focus:text-cream">
          Skip to content
        </a>
        <div className="[--mobile-bar:4rem] lg:[--mobile-bar:0px]">
          <AnnouncementBar />
          <Header />
          <main id="main" key={pathname} className="page-enter">
            {children}
          </main>
          <Footer />
          <QuickRail />
          <FloatingWhatsApp />
          <ScrollToTop />
          <MobileBottomNav />
        </div>
        <SearchDialog />
        <CartDrawer />
        <Toaster position="top-center" />
      </SiteUiProvider>
    </CartProvider>
  );
}
