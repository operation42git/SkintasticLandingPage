# Brief · landing: both designs show the app's time offers; the current design drops the old week

> **Accepted by Ivan Tomić, 2026-11-04.** Written by the Skintastic spec conversation from Ivan Tomić's answer of 2026-11-04 (the current design shows the new offers like the new design; the hero button reads "Povoljniji termini →"). The app's route is Skintastic ADR-0071 point 4 and brief `scheduling-offers-public-route`.

## Touches

- `src/config/offers-v2.ts` (read the app's route instead of the empty list; the `ponude=demo` fixture stays)
- `src/components/sections/OffPeakSection.tsx` (the current design: the offer list replaces the week cards)
- `src/components/sections/HeroSection.tsx` (the current design's hero off-peak button only)
- `src/components/ui/OffPeakLink.tsx` and `src/components/sections/LocationsSection.tsx` (the studio-card link, on the new data)
- `src/components/v2/V2Page.tsx` and `src/components/v2/Offers.tsx` (the new design: the asynchronous read and the route's shape)
- `src/config/offpeak.ts` (removed, with its imports, once nothing reads it)
- `messages/hr.json`, `messages/en.json` (`offPeak.*`, `hero.offPeak` and `locations.offPeak` only)
- tests, if any

Changing any other file: stop and ask. End your report with `git diff --stat origin/main...HEAD`.

**Goal**
Both designs show the partner's real time offers from the app (name, percentage, days and hours, studio), so the current design never claims "−10 %" or "cijeli dan" for an offer that is −30 % on one treatment on Wednesday 13–15.

**Decided** Ivan Tomić, 2026-11-04. Skintastic scheduling decisions 284–294 and 298, ADR-0071.

**Values**

| Field | Allowed values |
|---|---|
| the read | `GET {BOOKING_URL origin}/api/public/v1/franchisees/{slug}/offers?lang={locale}` (the `/v1` address since 2026-11-11, app note 13; same answer as the earlier `/api/public/franchisees/…`), the slug parsed from `BOOKING_URL`'s partner entry path `/book/f/{slug}`; if the path isn't a partner entry, the read is skipped with one console warning naming the reason, and the sections are hidden. Failure handling as `offpeak.ts` today: one console warning per page load naming the URL and the reason; a failed read hides the section. |
| answer | `{ offers: [{ name, serviceCode, percent, ranges: [{ weekdays, starts, ends }], locations: [{ slug, name }], validUntil }] }`, at most 3, largest first (the app orders them; don't reorder). An offer with no `ranges` or no `locations` is skipped. |
| ranges in words | weekdays as short day names in the locale; a run of three or more as a span ("Pon–Pet"); two, or with a gap, as a list ("Uto i Čet"; "Pon, Sri, Pet"); time "13:00–16:00". One line per range. |
| studios in words | the locations' names; all of the partner's bookable studios read "Oba studija" / "Both studios" when there are two, else the names joined with " i " / " and " |
| new design | `V2Page` reads the route asynchronously (an effect and state); `OfferWindowV2` takes the route's shape, and `Offers` renders every range line and every studio (scheduling decision 286 allows several ranges per offer; no flattening). Section 4 keeps its look as built. `?ponude=demo` still shows the fixture. |
| current design, section | `OffPeakSection` becomes the list of offers in the current design's look (its colours, font, spacing). Per offer, a row with: the name; the percentage as "do −{n} %" (one offer: "Do −{n} %"); each range line with a clock icon; the studios; and "do {date}" when `validUntil` is set. The whole row links to booking (`buildBookingHref` with `usluga` = `serviceCode` when there is one, and `centar` = the location slug when the offer has exactly one location). The heading, eyebrow and lead are the existing keys, with the lead's "10 %" removed (below). The 7-day cards, the selection, the detail, "Nastavi s ovim danom", the "other days" line and the legend go. |
| current design, hero | the off-peak button reads **"Povoljniji termini →"** (en "Better-priced times →"), links to the section, and shows only when there is at least one offer |
| studio card | the current design's studio-card link "Povoljniji termini u ovom studiju →" / "Better-priced times at this studio →" (`locations.offPeak`, aligned with the hero) shows only when at least one offer includes that studio, and links to the offers section |
| no offers | the section and the hero button are hidden in both designs (as today when the read fails) |
| messages | `offPeak.lead`: "<strong>Isti tretman, povoljnije</strong> – u odabranim terminima." / "<strong>The same treatment, for less</strong> – at selected times."; `hero.offPeak` as above. Remove the keys only the week used (`offPeak.kind.*`, `dayKind.*`, `examples`, `shortOnly`, `otherDays`, `openCalendar`, `today`, `cell.*`, `weekdays`, `dayTitle`, `continue*`, `exactNote`, `studio`, `regularDay`, `terms`, if unused); **keep** `offPeak.weekdaysShort` for the ranges in words. Add `offPeak.upTo` "do −{n} %" / "up to −{n} %", `offPeak.upToOne` "Do −{n} %" / "Up to −{n} %", `offPeak.until` "do {date}" / "until {date}", `offPeak.bothStudios` "Oba studija" / "Both studios", `offPeak.and` " i " / " and ". No visible text contains a fixed percentage. |

**Tests**
- `npm run lint` and `npm run build` pass.
- With a fixture answer of one offer (Noge kompletne, 30 %, Wednesday 13:00–15:00, Zapad) and of three offers: both designs at 1440 and 390 px, hr and en; the rows link to booking as above.
- With an empty answer and a failed read: no section and no hero button in either design; one console warning on the failure.
- `grep -n "10 %\|−10" messages/*.json` finds nothing in `offPeak` or `hero.offPeak`.

**Done when**
1. **Shown:** the screenshots above.
2. **The diff** lists only the Touches paths.
3. **Order:** merged no later than the app's time offers reach the environment the landing page reads (staging first).
4. **Before deploy,** the deployment confirms staging's and production's `NEXT_PUBLIC_BOOKING_URL` are `/book/f/{slug}`.
5. **Booking names (app note 02, 2026-11-11; ship only after app PR #1044 is on staging):** studios and partners get brand-prefixed short names (e.g. `skintastic-zagreb-zapad`, `skintastic-zagreb`); old names keep working as redirects. `locations.ts` carries each studio's CURRENT name, read from the app (Administracija > partner > "Linkovi za rezervaciju", or `GET /api/public/franchisees/{partner}`), because `?centar=` ignores old names and offers' `locations[].slug` carry the new ones. The booking base stays one setting, `NEXT_PUBLIC_BOOKING_URL` (`https://app.…/book/f/{partner}` for now); after the deploy it moves to the partner's new name there, and a later own booking domain changes only that setting. Unchanged: `?usluga=`, `?datum=`, `?vrijeme=`, UTM and click-id parameters. **Names read from staging on 2026-11-11 (after #1044):** partner `skintastic-zagreb`; studios `skintastic-zapad` (Zapad) and `skintastic-istok` (Istok).

**Out of scope**
- The app's route (built in Skintastic).
- The rest of the current design.

**Estimate** Half a day to a day.

## Update (Ivan, 2026-12-10)

Booking pages moved to `{booking origin}/{partner}` (Skintastic ADR-0078); `/book/f/{partner}` only redirects.
Production's `NEXT_PUBLIC_BOOKING_URL=https://booking.satindesk.com/skintastic-zagreb` named no partner for the old
parser, so offers and prices were never read. The partner is now read from both forms (`src/lib/booking-url.ts`,
tests in `booking-url.test.mts`).
