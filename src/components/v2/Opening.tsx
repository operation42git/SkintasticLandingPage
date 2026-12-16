"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { priceAt, type PriceInfo } from "@/config/prices";
import { OPENING, openingUtm, visibleOpeningOffers, type OpeningOffer } from "@/lib/opening";
import { offerView } from "@/lib/tracking";
import { BookButton } from "@/components/ui/BookButton";
import { StudioBaseLine, useLocations } from "@/components/ui/Price";
import { useViewEvent } from "@/components/legal/TagManager";

export type OpeningRow = { readonly offer: OpeningOffer; readonly info: PriceInfo };

/**
 * The Arena opening offers to show now: each one still in its dates and with Arena's bazna cijena from the app. None
 * while reading, with the prices switch off, when the read fails or Arena has no bazna for it: never an offer price
 * without its base (Ivan, 2026-12-10). The date is read in the browser, so a page built earlier still hides them on time.
 */
export function useOpening(): OpeningRow[] {
  const locations = useLocations();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  if (!now || !locations) return [];
  return visibleOpeningOffers(now).flatMap((offer) => {
    const info = priceAt(locations, OPENING.centar, offer.code);
    return info && info.baseCents !== null && info.baseDate !== null ? [{ offer, info }] : [];
  });
}

/** One offer: a booking link to Arena with the service pre-selected, sending offer_view once in view. */
function OpeningOfferRow({ row }: { row: OpeningRow }) {
  const t = useTranslations("v2.opening");
  const link = useRef<HTMLAnchorElement>(null);
  const { offer, info } = row;
  const utm = useMemo(() => openingUtm(offer.id), [offer.id]);
  useViewEvent(link, `offer_view:opening:${offer.id}`, offerView(offer.code));
  return (
    <BookButton
      anchorRef={link}
      placement="opening"
      centar={OPENING.centar}
      usluga={offer.code}
      utm={utm}
      className="of"
    >
      <div>
        <h3>{t(`offers.${offer.id}.name`)}</h3>
        <div className="wl ws">{t("studio")}</div>
        <div className="wl ws">{t("newClients")}</div>
        <div className="wl">{t(`offers.${offer.id}.when`)}</div>
        <StudioBaseLine info={info} className="bz" />
      </div>
      <span className="opc">
        <span className="pc">{t(`offers.${offer.id}.price`)}</span>
        <span className="ar" aria-hidden="true">
          →
        </span>
      </span>
    </BookButton>
  );
}

/** "Otvorenje skintastic Arena": a framed box under the hero, at #otvorenje-arena, until 31. 1. 2027. */
export function Opening({ rows }: { rows: OpeningRow[] }) {
  const t = useTranslations("v2.opening");
  const section = useRef<HTMLElement>(null);
  const shown = rows.length > 0;

  // The box appears after the prices load, so the browser can't jump to #otvorenje-arena by itself: do it once here.
  const jumped = useRef(false);
  useEffect(() => {
    if (!shown || jumped.current) return;
    jumped.current = true;
    if (window.location.hash === `#${OPENING.anchor}`) section.current?.scrollIntoView({ block: "start" });
  }, [shown]);

  if (!shown) return null;
  return (
    <div className="wrap">
      <section className="opn" id={OPENING.anchor} ref={section} aria-labelledby={`${OPENING.anchor}-title`}>
        <div className="opt">
          <h2 className="k ko" id={`${OPENING.anchor}-title`}>
            {t("label")}
          </h2>
          <p>{t("condition")}</p>
        </div>
        <div className="opr">
          {rows.map((row) => (
            <OpeningOfferRow key={row.offer.id} row={row} />
          ))}
        </div>
      </section>
    </div>
  );
}
