"use client";

import { useEffect, useState, type Ref } from "react";
import { buildBookingHref, type LinkConsent } from "@/config/booking";
import "@/config/consent";
import { CONSENT_UPDATED_EVENT, getConsent, getHandover } from "@/lib/consent";
import { bookClick, type BookPlacement } from "@/lib/tracking";
import { track } from "@/components/legal/TagManager";

/**
 * The cookie choice a booking link carries: ad-click IDs only while ads are allowed, and the handover (consent value and
 * id) once a choice exists. Follows a change of choice without a reload.
 */
export function useLinkConsent(): LinkConsent {
  const [consent, setConsent] = useState<LinkConsent>({ adsAllowed: false });

  useEffect(() => {
    const read = () => {
      const handover = getHandover();
      setConsent({ adsAllowed: getConsent()?.ads === true, ...(handover ? { handover } : {}) });
    };
    read();
    window.addEventListener(CONSENT_UPDATED_EVENT, read);
    return () => window.removeEventListener(CONSENT_UPDATED_EVENT, read);
  }, []);

  return consent;
}

type BookButtonProps = {
  /** Where the button sits, sent with the `book_click` event (brief landing-gtm-events). */
  placement: BookPlacement;
  centar?: string;
  usluga?: string;
  /** The link's own utm keys; the visitor's own campaign keys win (config/booking.ts). */
  utm?: Readonly<Record<string, string>>;
  className?: string;
  /** The link element, for a view event (Offers). */
  anchorRef?: Ref<HTMLAnchorElement>;
  children: React.ReactNode;
};

export function BookButton({ placement, centar, usluga, utm, className, anchorRef, children }: BookButtonProps) {
  const consent = useLinkConsent();
  const [href, setHref] = useState(() => buildBookingHref({ centar, usluga, utm }));

  useEffect(() => {
    setHref(buildBookingHref({ centar, usluga, utm }, window.location.search, consent));
  }, [centar, usluga, utm, consent]);

  return (
    <a ref={anchorRef} href={href} className={className} onClick={() => track(bookClick(placement, centar))}>
      {children}
    </a>
  );
}
