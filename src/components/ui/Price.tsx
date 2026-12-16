"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  PRICES_FROM_APP,
  formatAmount,
  formatBaseDate,
  loadLocations,
  loadPrices,
  type ApiLocation,
  type PriceInfo,
} from "@/config/prices";

type Prices = Map<string, PriceInfo> | null;

/**
 * The app's prices (see config/prices.ts). `undefined` while reading or with the switch off; then null when the
 * read failed, else the map.
 */
export function usePrices(): Prices | undefined {
  const [prices, setPrices] = useState<Prices | undefined>(undefined);
  useEffect(() => {
    if (!PRICES_FROM_APP) return;
    let cancelled = false;
    loadPrices().then((loaded) => {
      if (!cancelled) setPrices(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return prices;
}

/**
 * A price by catalogue code: the app's lowest price, shown only together with its bazna cijena (Pravilnik o isticanju
 * bazne cijene, NN 132/2026; Ivan, 2026-12-10). Nothing with the switch off, while reading, when the read fails, when
 * the app doesn't return the code or has no bazna cijena for it: never a typed price, never one without its base.
 */
export function usePrice(code: string): { show: boolean; text: string | null; info: PriceInfo | null } {
  const locale = useLocale();
  const prices = usePrices();
  if (!PRICES_FROM_APP) return { show: false, text: null, info: null };
  const info = prices?.get(code) ?? null;
  const show = info !== null && info.baseCents !== null && info.baseDate !== null;
  return { show, text: show && info ? formatAmount(info.cents, locale) : null, info: show ? info : null };
}

/** The app's amount, or nothing (see usePrice). `typed` is kept for the callers but no longer shown. */
export function PriceAmount({ code }: { code: string; typed?: ReactNode }) {
  const { show, text } = usePrice(code);
  return show ? <>{text}</> : null;
}

/** "Bazna cijena: 99,90 €", the app's bazna cijena (the booking page's and the price list file's), next to its price. */
export function BaseLine({ code, className }: { code: string; className?: string }) {
  const locale = useLocale();
  const t = useTranslations("prices");
  const { info } = usePrice(code);
  if (!info || info.baseCents === null || info.baseDate === null) return null;
  return (
    <span className={className}>
      {t("base", { date: formatBaseDate(info.baseDate, locale), amount: formatAmount(info.baseCents, locale) })}
    </span>
  );
}

/**
 * The partner's studios with their prices (see config/prices.ts). `undefined` while reading or with the switch off;
 * then null when the read failed, else the list.
 */
export function useLocations(): ApiLocation[] | null | undefined {
  const [locations, setLocations] = useState<ApiLocation[] | null | undefined>(undefined);
  useEffect(() => {
    if (!PRICES_FROM_APP) return;
    let cancelled = false;
    loadLocations().then((loaded) => {
      if (!cancelled) setLocations(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return locations;
}

/** "Bazna cijena: 119,90 €" from one studio's price data (the Arena opening offers). */
export function StudioBaseLine({ info, className }: { info: PriceInfo; className?: string }) {
  const locale = useLocale();
  const t = useTranslations("prices");
  if (info.baseCents === null || info.baseDate === null) return null;
  return (
    <span className={className}>
      {t("base", { date: formatBaseDate(info.baseDate, locale), amount: formatAmount(info.baseCents, locale) })}
    </span>
  );
}
