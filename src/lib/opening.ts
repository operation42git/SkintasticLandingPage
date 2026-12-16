/**
 * The skintastic Arena opening offers (Ivan, 2026-12-16): a hand-written section under the hero, at #otvorenje-arena.
 * Both offers are akcije at Arena in the app (Financije > Popusti), for new clients and the first treatment only; the
 * app gives the price, the landing only links to it with the service pre-selected.
 *
 * Pure on purpose: `node --test src/lib/opening.test.mts` runs it without a browser.
 */

export type OpeningOfferId = "supergirl" | "pazusi";

export type OpeningOffer = {
  readonly id: OpeningOfferId;
  /** The app's catalogue code, sent as ?usluga= and used to read the bazna cijena. */
  readonly code: string;
  /** The last day the offer is shown, YYYY-MM-DD, Zagreb time. */
  readonly until: string;
};

export const OPENING = {
  /** The section's id: campaign links end in #otvorenje-arena. */
  anchor: "otvorenje-arena",
  centar: "skintastic-arena",
  /** The utm keys each offer link carries, unless the visitor arrived with their own. */
  utmSource: "landing",
  utmCampaign: "otvorenje-arena",
  offers: [
    { id: "supergirl", code: "pkg_supergirl_f", until: "2027-01-10" },
    { id: "pazusi", code: "alc_underarms", until: "2027-01-31" },
  ] as readonly OpeningOffer[],
} as const;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The end of a day in Zagreb. The offers run in January, so Central European Time (UTC+1). */
export function endOfDayZagreb(date: string): number {
  if (!DATE.test(date)) return Number.NaN;
  return new Date(`${date}T23:59:59.999+01:00`).getTime();
}

/** The offers still running at `now`, in their order; none after the last day. */
export function visibleOpeningOffers(now: Date, offers: readonly OpeningOffer[] = OPENING.offers): OpeningOffer[] {
  const time = now.getTime();
  return offers.filter((offer) => time <= endOfDayZagreb(offer.until));
}

/** The utm keys of one offer link. */
export function openingUtm(id: OpeningOfferId): Record<string, string> {
  return { utm_source: OPENING.utmSource, utm_campaign: OPENING.utmCampaign, utm_content: id };
}
