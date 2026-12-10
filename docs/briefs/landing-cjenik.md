# Landing: the price list file on skintastic.hr

Ivan, 2026-12-10. NN 132/2026 (from 17 Nov 2026), as summarised in the app repo's `docs/briefs/sales-bazna-cijena.md`;
a lawyer is still to confirm:
- Art. 3(1): the price list file is published "na svojim mrežnim stranicama", on the trader's own website.
- Art. 6(2): updates go at the same address.

So the file is served from skintastic.hr itself, always current, and not by forwarding to booking.satindesk.com.

## Now: a direct link (Ivan, 2026-12-10)

No relay for now, to avoid the extra DigitalOcean cost:
- The footer's "Cjenik (CSV)" / "Price list (CSV)" / "Preisliste (CSV)" links straight to the app's file,
  `{booking origin}/api/public/franchisees/{partner}/cjenik` (`priceListUrl()` in `src/config/prices.ts`; the
  partner is read from `NEXT_PUBLIC_BOOKING_URL`). It shows with `NEXT_PUBLIC_PRICE_LIST=1`.
- Nothing on the site links to `skintastic.hr/cjenik`.
- **Per-studio files:** no landing change. Once the app publishes one file per studio, the same partner address shows
  its "Cjenici" page listing each studio's file.

**The relay is parked.** `services/cjenik` stays in the repository, unused and not deployed. Set it up (the steps
below) only if the ministry, or the lawyer, says the file must be served from the trader's own domain.

## The parked relay

## How

The landing is a static site and can't fetch from another server, so a small relay service runs next to it in the
same DigitalOcean app: `services/cjenik` (Node 20, no dependencies, tests: `node --test services/cjenik`). It owns
the `/cjenik` route.

| Address | What |
|---|---|
| `skintastic.hr/cjenik` | A short page (hr; en/de with `?lang=`) listing the files. |
| `skintastic.hr/cjenik/skintastic-zagreb.csv` | The partner's file. Fetched from `{booking origin}/api/public/franchisees/{partner}/cjenik` on every request, with the app's `Content-Type` and `Content-Disposition` (the prescribed file name with its timestamp). Cached at most 5 minutes. |

Rules:
- The partner is read from `BOOKING_URL` the same way the landing does: `{origin}/{partner}`, or the legacy
  `/book/f/{partner}`.
- Only listed names are served; anything else is a 404 and is never fetched.
- If the app fails, the file answers 502 and the page says the list is unavailable.

**Per-studio files:** the app will publish one file per studio once their prices differ (from 4 Jan; brief
fix-price-list-file-rules, "The partner address for software"). `listFiles()` asks the partner address with
`Accept: application/json`:
- **A JSON list** `{"files": [{"studio", "name", "oib", "url", …}]}`: one entry per studio, each served at
  `/cjenik/{studio}.csv` from its fixed `url`. An entry with `studio: null` (equal lists) is served at
  `/cjenik/{partner}.csv`. Only urls on the booking origin are taken.
- **Today's answer**, the partner's CSV itself: one file at `/cjenik/{partner}.csv`.
- **404:** no files.

It deliberately doesn't use `?format=json`: today's app rejects it with a 400. The list is read at most once a minute,
so a new studio appears without a landing change.

**Footer:** "Cjenik (CSV)" / "Price list (CSV)" / "Preisliste (CSV)" in the Pravno column. It shows only with
`NEXT_PUBLIC_PRICE_LIST=1`, so it goes live with the relay, never before.

## Setting it up (DigitalOcean screen)

1. Merge the PR. Nothing visible changes yet.
2. In DigitalOcean, open the landing's app.
3. Click **Add components** (or **Create → Create Resources From Source Code**).
4. Choose **GitHub**:
   - repository `operation42git/SkintasticLandingPage`, branch `main`;
   - **Source directory** `/services/cjenik`;
   - keep **Autodeploy** on.
   DigitalOcean detects a Node.js **Web Service**.
5. In the component's settings:
   - **Name:** `cjenik`
   - **Run command:** `npm start` (build command empty)
   - **HTTP port:** `8080`
   - **Instance size:** the smallest
   - **HTTP request routes:** `/cjenik`. The service works whether or not the prefix is kept.
6. In the component's **Environment Variables**, add `BOOKING_URL` = `https://booking.satindesk.com/skintastic-zagreb`
   (the same value as the static site's `NEXT_PUBLIC_BOOKING_URL`).
7. **Create resources** / **Deploy**, and wait until the deploy is done.
8. Check that https://skintastic.hr/cjenik shows the list and that the link downloads the CSV with a name like
   `cjenik_…_skintastic-zagreb_….csv`.
9. On the **static site** component, under Settings → Environment Variables, add `NEXT_PUBLIC_PRICE_LIST` = `1` (and,
   for the prices, `NEXT_PUBLIC_PRICES_FROM_APP` = `1`). Save; it redeploys.
10. Check the footer link and the "Cijena na …" lines on skintastic.hr.
