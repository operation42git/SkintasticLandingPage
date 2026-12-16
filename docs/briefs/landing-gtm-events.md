# Landing: Google Tag Manager and events

Ivan, 2026-11-30 (brief `docs/briefs/landing-gtm-events.md` in the Skintastic repo). Container `GTM-5VV3VDZZ`.
**Our code decides which events are sent and what they carry; the marketing expert only routes them inside Tag
Manager.** No personal or health data is pushed.

## Setting

`NEXT_PUBLIC_GTM_ID` (build-time, in `.env.example`). Empty: nothing loads. Set it in the DigitalOcean app settings
and redeploy.

## Consent (basic consent mode)

`src/lib/tracking.ts` (tests: `node --test src/lib/tracking.test.mts`), mounted by
`src/components/legal/TagManager.tsx` in the layout.

1. **Before any Google script:** `gtag('consent','default')` with all four signals `denied`.
2. **Once analytics or ads is allowed** (on load, and after `skt:consent-updated`):
   - the consent update: analytics → `analytics_storage`; ads → `ad_storage`, `ad_user_data`, `ad_personalization`;
   - then the standard container load (`gtm.start` + `gtm.js?id=…`), once.
3. **Withdrawal:** the update with `denied`. The container stays for the rest of the visit, so every tag needs
   "Additional consent checks" in Tag Manager.

Without consent there is no request to googletagmanager.com. Marketing's pasted snippet (gtag.js and GTM mixed,
loaded before consent) is not used.

## Events

Pushed only while the container is loaded (before consent nothing is pushed or queued).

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
