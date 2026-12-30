# Landing: Google Tag Manager and events

Ivan, 2026-11-30 (brief `docs/briefs/landing-gtm-events.md` in the Skintastic repo). Container `GTM-5VV3VDZZ`.
**Our code decides which events are sent and what they carry; the marketing expert only routes them inside Tag
Manager.** No personal or health data is pushed.

## Setting

`NEXT_PUBLIC_GTM_ID` (build-time, in `.env.example`). Empty: nothing loads. Set it in the DigitalOcean app settings
and redeploy.

## Consent (advanced consent mode)

Ivan, 2026-12-30 (Skintastic brief `docs/briefs/booking-consent-mode-advanced.md`, parts 3, 4 and 7; ADR-0082
amends ADR-0075 point 4). The same set-up as the booking pages; it ships in the same release as theirs, after the
marketing expert's container check (that brief, part 6). Until 2026-12-30 the site ran basic mode (nothing from
Google before consent).

`src/lib/tracking.ts` (tests: `node --test src/lib/tracking.test.mts`), mounted by
`src/components/legal/TagManager.tsx` in the layout.

1. **On page open, before any Google script:** `gtag('consent','default')` with all four signals `denied` and
   `wait_for_update: 500`, then `gtag('set','ads_data_redaction',true)`. No `url_passthrough`.
2. **A stored choice** (on load) or a new one (after `skt:consent-updated`): the consent update, analytics →
   `analytics_storage`; ads → `ad_storage`, `ad_user_data`, `ad_personalization`. Sent only when the state changes.
3. **Then the standard container load** (`gtm.start` + `gtm.js?id=…`), once, with or without consent. Without
   consent Google's tags run cookieless (no `_ga`/`_gcl` cookies) and send only the denied pings.
4. **Withdrawal:** the update with `denied`.

Every non-Google tag in the container (Meta and anything else) must have "Require additional consent for tag to
fire" (`ad_storage` or `analytics_storage`): the container now loads for every visitor. Meta waits for Oglasi.

Banner: one sentence added to the main text and one to the settings window (`cookieConsent.text`,
`cookieConsent.settingsGoogle`, same texts as the booking pages); `BANNER_VERSION` `2026-12-30.1`, the booking
pages' `BOOKING_BANNER_VERSION_ADVANCED`. `CONSENT_GENERATION` stays 1 until Ivan decides whether returning visitors
are asked again (then 2 here and in the app, in the same release).

Marketing's pasted snippet (gtag.js and GTM mixed) is not used.

## Events

Pushed with or without consent, always after the consent default (without consent Google's tags send them cookieless).

| Event | When | Fields |
|---|---|---|
| page views | Tag Manager's own page-view / history-change triggers | none from us |
| `book_click` | a booking link click | `placement`, `centar` (studio slug or `none`) |
| `phone_click` | a `tel:` link click | `placement` (`header`, `contact`) |
| `whatsapp_click` | a WhatsApp link click | `placement` (`header`, `contact`) |
| `price_list_view` | the featured treatments with prices half in view, once per page view | none |
| `offer_view` | an offer half in view, once per offer per page view | `offer_id` (catalogue code; `all` for an offer on all treatments) |

`book_click` placements:

| Placement | Where |
|---|---|
| `header` | the header button |
| `hero` | the hero offer |
| `opening` | an offer row in "Otvorenje skintastic Arena" (until 31. 1. 2027.) |
| `treatments` | "Svi tretmani" |
| `prices` | the featured treatment cards with prices |
| `offers` | Povoljniji termini rows |
| `locations` | a studio's "Rezerviraj" |
| `sticky_bar` | the phone's bottom bar |

`footer` is reserved: the footer has no booking link today. `offers` and `locations` are additions to the brief's list,
because those buttons exist on the page.

`offer_view` is sent for the hero offer, each Otvorenje skintastic Arena row and each Povoljniji termini row.

## Privacy page

The cookie list (Nužni / Analitika / Oglasi): `skt_consent`, `skt_consent_id`, `_ga`, `_ga_*`, `_gcl_au`.
Add `_fbp` under Oglasi if the expert adds Meta in the container.

Advanced mode (hr and de): „Analitika i oglasi” describes the cookieless signals before consent; „Primatelji” names
Google with and without consent, and Meta Platforms Ireland Ltd. only with Oglasi; „Pravna osnova” names legitimate
interest (čl. 6. st. 1. lit. f) GDPR-a) for the cookieless signals. That legal basis is the brief's part 5 reading;
the data protection adviser confirms it before release.
