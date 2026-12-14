"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { externalHref, hoursFor, locationsOf, mapsSearchHref } from "@/config/locations";
import { BookButton } from "@/components/ui/BookButton";
import { withBrand } from "@/components/ui/Brand";


export function Locations() {
  const t = useTranslations("v2.locations");
  const locale = useLocale();
  const zagreb = [...locationsOf("bookable"), ...locationsOf("teaser")];
  const family = locationsOf("external");

  return (
    <section className="wrap loc" id="v2-lokacije">
      <h2>{t("title")}</h2>
      <div className="lg">
        {zagreb.map((location) => {
          const teaser = location.type === "teaser";
          // The photo from locations.ts, as in the current design; without one, a quiet tile with a small label.
          const photo = location.image;
          const maps = mapsSearchHref(location.address);
          return (
            <article key={location.id} className={teaser ? "soon" : undefined}>
              <div className={`lp ${photo ? "" : teaser ? (t.has(`opening.${location.id}`) ? "lpt" : "lp3") : "lp2"}`}>
                {photo ? (
                  <Image
                    src={photo}
                    alt={location.name}
                    fill
                    className="object-cover"
                    style={{ objectPosition: "center 20%" }}
                    sizes="(max-width: 900px) 100vw, 400px"
                  />
                ) : teaser && t.has(`opening.${location.id}`) ? (
                  // The teaser tile (Ivan, 2026-11-28): no photo of the studio yet, so the opening date in the brand style.
                  <span className="ta" aria-hidden="true">
                    <span className="ta-k">{t(`tile.${location.id}`)}</span>
                    <span className="ta-d">{t(`opening.${location.id}`)}</span>
                    {/* The brand as a signature (Ivan, 2026-11-29: option B): logo | the studio's own name. */}
                    <span className="ta-s">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/images/logos/logo-full-dark.svg" alt="" />
                      <span className="ta-n">{location.name.replace(/^skintastic\s+/i, "")}</span>
                    </span>
                  </span>
                ) : (
                  <span>{t.has(`tile.${location.id}`) ? t(`tile.${location.id}`) : location.name}</span>
                )}
              </div>
              {/* The "Uskoro" badge on the phone, where the tile is hidden (Ivan, 2026-11-28). */}
              {teaser && t.has(`tile.${location.id}`) && !t.has(`opening.${location.id}`) ? <span className="sb">{t(`tile.${location.id}`)}</span> : null}
              <h3>{location.name}</h3>
              <p>{location.address}</p>
              {teaser ? (
                <>
                  <p className="mut">{t("soon")}</p>
                  {/* Once the studio is in the app, its appointments can be booked before it opens (Ivan, 2026-12-07). */}
                  {location.slug ? <p className="mut">{t("bookNow")}</p> : null}
                  {location.slug || maps ? (
                    <div className="ll">
                      {location.slug ? (
                        <BookButton placement="locations" centar={location.slug} className="lnk">
                          {t("book")}
                        </BookButton>
                      ) : null}
                      {maps ? (
                        <a className="lnk2" href={maps} target="_blank" rel="noopener noreferrer">
                          {t("directions")}
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </>
              ) : (
                <>
                  {hoursFor(location, locale) ? <p className="mut">{hoursFor(location, locale)}</p> : null}
                  <div className="ll">
                    <BookButton placement="locations" centar={location.slug} className="lnk">
                      {t("book")}
                    </BookButton>
                    {maps ? (
                      <a className="lnk2" href={maps} target="_blank" rel="noopener noreferrer">
                        {t("directions")}
                      </a>
                    ) : (
                      <span className="lnk2">{t("directions")}</span>
                    )}
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
      <p className="fam">
        <span className="fl">{withBrand(t("family"))}</span>
        <span>
          {family.map((location, index) => {
            const href = externalHref(location);
            return (
              <span key={location.id}>
                {index > 0 ? " · " : ""}
                {href ? (
                  <a href={href} target="_blank" rel="noopener">
                    {location.name} ↗
                  </a>
                ) : (
                  location.name
                )}
              </span>
            );
          })}
        </span>
      </p>
    </section>
  );
}
