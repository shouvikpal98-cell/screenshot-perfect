import type { ReactNode } from "react";

import { WhatsAppIcon } from "@/components/site/icons";
import { useCatalog } from "@/lib/catalog";
import { normalizeWhatsappNumber, whatsappUrl } from "@/lib/whatsapp";

export const WHATSAPP_DISABLED_NOTE = "WhatsApp ordering is not enabled yet. The WhatsApp number will be added soon.";

export function useWhatsapp() {
  const { settings } = useCatalog();
  return {
    enabled: normalizeWhatsappNumber(settings.whatsappNumber) !== null,
    brandName: settings.brandName,
    link: (message: string) => whatsappUrl(settings.whatsappNumber, message),
  };
}

type WhatsAppActionProps = {
  message: string;
  className: string;
  children: ReactNode;
  /** Show the "not enabled yet" sentence under the button when no number is configured. */
  withNote?: boolean;
  noteClassName?: string;
  icon?: boolean;
};

/** Opens a prepared WhatsApp chat in a new tab. Never sends anything by itself. */
export function WhatsAppAction({ message, className, children, withNote = false, noteClassName, icon = true }: WhatsAppActionProps) {
  const { link } = useWhatsapp();
  const href = link(message);
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {icon && <WhatsAppIcon />}
        {children}
      </a>
    );
  }
  return (
    <>
      <button type="button" disabled title={WHATSAPP_DISABLED_NOTE} className={className}>
        {icon && <WhatsAppIcon />}
        {children}
      </button>
      {withNote && <p className={noteClassName ?? "mt-2 text-xs leading-relaxed text-muted-foreground"}>{WHATSAPP_DISABLED_NOTE}</p>}
    </>
  );
}
