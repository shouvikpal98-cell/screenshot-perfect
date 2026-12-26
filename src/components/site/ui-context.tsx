import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type SiteUi = { searchOpen: boolean; setSearchOpen: (open: boolean) => void };

const SiteUiContext = createContext<SiteUi | null>(null);

export function SiteUiProvider({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const value = useMemo(() => ({ searchOpen, setSearchOpen }), [searchOpen]);
  return <SiteUiContext.Provider value={value}>{children}</SiteUiContext.Provider>;
}

export function useSiteUi(): SiteUi {
  const context = useContext(SiteUiContext);
  if (!context) throw new Error("useSiteUi must be used inside SiteUiProvider");
  return context;
}
