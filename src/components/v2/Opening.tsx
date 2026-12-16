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

/** One offer card: a booking link to Arena with the service pre-selected, sending offer_view once in view. */
function OpeningCard({ row }: { row: OpeningRow }) {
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
      className="opc2"
    >
      <span className="opd">{t(`offers.${offer.id}.when`)}</span>
      <h3>{t(`offers.${offer.id}.name`)}</h3>
      <span className="opw">{t("newClients")}</span>
      <span className="opp">{t(`offers.${offer.id}.price`)}</span>
      <StudioBaseLine info={info} className="bz" />
      <span className="btn">{t("cta")}</span>
    </BookButton>
  );
}

/**
 * "Otvorenje skintastic Arena" under the hero, at #otvorenje-arena, until 31. 1. 2027.: a heading, one card per offer
 * with a large price and its own button, and who may use them as a footnote (Ivan, 2026-12-16).
 */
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
        <div className="oph">
          <span className="k ko">{t("kicker")}</span>
          <h2 id={`${OPENING.anchor}-title`}>
            {t("title")} <em>{t("titleItalic")}</em>
          </h2>
          <p>{t("intro")}</p>
        </div>
        <div className="opcs">
          {rows.map((row) => (
            <OpeningCard key={row.offer.id} row={row} />
          ))}
        </div>
        <p className="opf">{t("footnote")}</p>
      </section>
    </div>
  );
}
