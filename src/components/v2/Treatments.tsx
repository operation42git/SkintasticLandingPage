"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { treatmentsV2 } from "@/config/treatments-v2";
import { BookButton } from "@/components/ui/BookButton";
import { BaseLine, PriceAmount, usePrice } from "@/components/ui/Price";
import { useViewEvent } from "@/components/legal/TagManager";
import { priceListView } from "@/lib/tracking";

/** "od 59,90 €" (the app's lowest price when the switch is on) and its bazna cijena; nothing without a price. */
function TreatmentPrice({ code, from, typed }: { code: string; from: string; typed: string }) {
  const { show } = usePrice(code);
  if (!show) return null;
  return (
    <span className="pw">
      <span className="p">
        <small>{from}</small>
        <PriceAmount code={code} typed={typed} />
      </span>
      <BaseLine code={code} className="bz" />
    </span>
  );
}

export function Treatments() {
  const t = useTranslations("v2.treatments");
  // The featured treatments with their prices are the landing's price list (price_list_view).
  const prices = useRef<HTMLDivElement>(null);
  useViewEvent(prices, "price_list_view", priceListView());
  return (
    <div className="wrap" id="v2-tretmani">
      <section className="tp2">
        <div className="tl">
          <span className="k">{t("label")}</span>
          <h2>{t("title")}</h2>
          <p>{t("text")}</p>
          <BookButton placement="treatments" className="btn">{t("all")}</BookButton>
        </div>
        <div className="tr3" ref={prices}>
          <span className="k">{t("featured")}</span>
          <div className="t3">
            {treatmentsV2.map((item) => (
              <BookButton key={item.key} placement="prices" usluga={item.code}>
                <h3>{t(`items.${item.key}.name`)}</h3>
                <TreatmentPrice code={item.code} from={t("from")} typed={t(`items.${item.key}.price`)} />
              </BookButton>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
