"use client";

import "./v2.css";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { loadOffers, setOffersShown, type OfferWindowV2 } from "@/config/offers-v2";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Opening, useOpening } from "./Opening";
import { Treatments } from "./Treatments";
import { Offers } from "./Offers";
import { Steps } from "./Steps";
import { Review } from "./Review";
import { Why } from "./Why";
import { Technology } from "./Technology";
import { Locations } from "./Locations";
import { Faq } from "./Faq";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { StickyBar } from "./StickyBar";

/** The new design, in the mockup's "Novo" order. */
export function V2Page() {
  const locale = useLocale();
  // The partner's offers from the app (or the ?ponude=demo set), read once the page is in the browser.
  const [offers, setOffers] = useState<OfferWindowV2[]>([]);
  useEffect(() => {
    let cancelled = false;
    loadOffers(window.location.search, locale).then((loaded) => {
      if (cancelled) return;
      setOffers(loaded);
      setOffersShown(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);
  // The Arena opening offers (until 31. 1. 2027.); the hero links down to them while they show.
  const opening = useOpening();
  return (
    <div className="v2">
      <Header />
      <main>
        <Hero opening={opening.length > 0} />
        <Opening rows={opening} />
        <Treatments />
        <Offers offers={offers} />
        <Steps />
        <Locations />
        <Review />
        <Why />
        <Technology />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <StickyBar />
    </div>
  );
}
