/**
 * The price list relay: serves the booking app's price list files from skintastic.hr itself (Ivan, 2026-12-10;
 * NN 132/2026, Art. 3(1) "na svojim mrežnim stranicama", Art. 6(2) updates at the same address).
 *
 * Runs as a small service in the landing's DigitalOcean app, routed at /cjenik (docs/briefs/landing-cjenik.md):
 *   /cjenik                    a short page listing the files (hr, en, de with ?lang=)
 *   /cjenik/{partner}.csv      the partner's file, fetched from the app on every request (always current), with the
 *                              app's Content-Type and Content-Disposition (the prescribed file name)
 * Works whether or not DigitalOcean strips the /cjenik prefix. No dependencies; Node 20 or later.
 *
 *   /cjenik/{studio}.csv       a studio's file, once the app publishes one per studio (see `listFiles`)
 * The list comes from the app on every request (cached a minute), so a new studio shows up without a landing change.
 */
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

/** A short name as the app makes them: lowercase letters, digits and hyphens. */
const NAME = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

/** The partner in a booking address: `{origin}/{partner}` or the legacy `{origin}/book/f/{partner}` (as the landing). */
export function partnerOf(bookingUrl) {
  let url;
  try {
    url = new URL(bookingUrl);
  } catch {
    return null;
  }
  const parts = url.pathname.split("/").filter(Boolean);
  const name = parts.length === 1 ? parts[0] : parts.length === 3 && parts[0] === "book" && parts[1] === "f" ? parts[2] : "";
  return NAME.test(name) && name !== "book" ? { origin: url.origin, partner: name } : null;
}

const TEXT = {
  hr: {
    title: "Cjenik",
    intro:
      "Maloprodajne i bazne cijene usluga skintastic studija u Zagrebu, u CSV formatu. Datoteka je uvijek ažurna na istoj adresi.",
    file: "Cjenik (CSV)",
    none: "Cjenik trenutačno nije dostupan. Pokušajte ponovno za nekoliko minuta.",
    back: "← skintastic.hr",
  },
  en: {
    title: "Price list",
    intro: "Retail and base prices of the skintastic studios in Zagreb, as a CSV file. The file is always current at the same address.",
    file: "Price list (CSV)",
    none: "The price list is not available right now. Please try again in a few minutes.",
    back: "← skintastic.hr",
  },
  de: {
    title: "Preisliste",
    intro:
      "Verkaufs- und Basispreise der skintastic Studios in Zagreb als CSV-Datei. Die Datei ist unter derselben Adresse immer aktuell.",
    file: "Preisliste (CSV)",
    none: "Die Preisliste ist gerade nicht verfügbar. Bitte versuche es in ein paar Minuten erneut.",
    back: "← skintastic.hr",
  },
};

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function listPage(lang, files) {
  const t = TEXT[lang] ?? TEXT.hr;
  const items = files.length
    ? `<ul>${files.map((f) => `<li><a href="/cjenik/${escapeHtml(f.slug)}.csv" download>${escapeHtml(f.label ?? t.file)}</a></li>`).join("")}</ul>`
    : `<p>${escapeHtml(t.none)}</p>`;
  return `<!doctype html>
<html lang="${lang in TEXT ? lang : "hr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(t.title)} · skintastic</title>
<style>
  body { margin: 0; background: #f5efe8; color: #1a1516; font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 640px; margin: 0 auto; padding: 48px 16px; }
  h1 { font-weight: 400; font-size: 36px; margin: 0 0 12px; }
  p { color: #5a5050; }
  ul { padding: 0; list-style: none; }
  li { margin: 10px 0; }
  a { color: #1a1516; }
  li a { display: inline-block; padding: 10px 18px; border: 1.5px solid #1a1516; border-radius: 999px; text-decoration: none; font-weight: 600; }
  .back { display: inline-block; margin-top: 32px; font-size: 14px; }
</style>
</head>
<body>
<main>
<h1>${escapeHtml(t.title)}</h1>
<p>${escapeHtml(t.intro)}</p>
${items}
<a class="back" href="/${lang in TEXT ? lang : "hr"}/">${escapeHtml(t.back)}</a>
</main>
</body>
</html>`;
}

function partnerFileUrl(source) {
  return `${source.origin}/api/public/franchisees/${encodeURIComponent(source.partner)}/cjenik`;
}

/** "Skintastic Zapad" → "skintastic Zapad": the brand is always lowercase (as on the landing). */
function brandCase(text) {
  return String(text).replace(/\bskintastic\b/gi, "skintastic");
}

/**
 * The files, each { slug, label?, url }: `slug` is the address part (/cjenik/{slug}.csv), `url` the app's fixed file.
 *
 * The app's partner address asked for JSON (`Accept: application/json`; brief fix-price-list-file-rules, "The partner address for software"):
 *   {"partner", "files": [{"studio": slug or null, "name", "oib", "url", "fileName", "publishedAt"}]}
 * One entry per OIB; `studio: null` (the studios' lists are equal) is served as the partner's file. Before the app
 * ships that answer it sends the partner's CSV itself (text/csv): then that is the one file. 404: no file.
 * Only files on the booking origin are taken, so the relay can never be pointed at another server.
 */
export async function listFiles(source, fetchImpl) {
  // Asked with the Accept header only: today's app rejects ?format=json (400) but answers this with its CSV.
  const response = await fetchImpl(partnerFileUrl(source), { headers: { Accept: "application/json" } });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok) {
    await response.body?.cancel?.();
    // 404: no open public studio, so no file. Anything else is a failure (502 for a file, "unavailable" on the page).
    if (response.status === 404) return [];
    throw new Error(`answered ${response.status}`);
  }
  if (type.startsWith("text/csv")) {
    await response.body?.cancel?.();
    return [{ slug: source.partner, url: partnerFileUrl(source) }];
  }
  if (!type.startsWith("application/json")) {
    await response.body?.cancel?.();
    throw new Error(`unexpected ${type || "no content type"}`);
  }
  const body = await response.json();
  const files = [];
  for (const entry of Array.isArray(body?.files) ? body.files : []) {
    let url;
    try {
      url = new URL(entry?.url);
    } catch {
      continue;
    }
    if (url.origin !== source.origin) continue;
    const studio = entry.studio ?? null;
    let slug = studio === null ? source.partner : String(studio);
    if (!NAME.test(slug)) continue;
    // Equal lists under several OIBs: one partner entry per OIB.
    if (files.some((f) => f.slug === slug)) slug = `${slug}-${String(entry.oib ?? files.length).replace(/[^0-9a-z]/gi, "")}`;
    if (!NAME.test(slug) || files.some((f) => f.slug === slug)) continue;
    files.push({ slug, url: url.href, ...(studio !== null && entry.name ? { label: brandCase(entry.name) } : {}) });
  }
  return files;
}

/** The request handler, with the booking address and `fetch` passed in (tests give their own). */
export function createHandler({ bookingUrl, fetchImpl = fetch, log = console, cacheMs = 60_000 }) {
  const source = partnerOf(bookingUrl ?? "");
  if (!source) log.warn(`cjenik: BOOKING_URL names no partner ({origin}/{partner}), every file answers 503`);

  // The list, read at most once a minute (the page and its file links ask in quick succession).
  let cached = null;
  const files = async () => {
    if (cached && Date.now() - cached.at < cacheMs) return cached.files;
    const list = await listFiles(source, fetchImpl);
    cached = { at: Date.now(), files: list };
    return list;
  };

  return async function handle(req, res) {
    const url = new URL(req.url ?? "/", "http://relay");
    // DigitalOcean may or may not strip the route's /cjenik prefix: accept both.
    const rest = url.pathname.replace(/^\/cjenik(?=\/|$)/, "") || "/";
    const send = (status, headers, body) => {
      res.writeHead(status, { "X-Content-Type-Options": "nosniff", ...headers });
      res.end(req.method === "HEAD" ? undefined : body);
    };

    if (req.method !== "GET" && req.method !== "HEAD") return send(405, { Allow: "GET, HEAD" }, "");
    if (rest === "/healthz") return send(200, { "Content-Type": "text/plain" }, "ok");

    if (rest === "/") {
      const lang = url.searchParams.get("lang") ?? "hr";
      let list = [];
      if (source) {
        try {
          list = await files();
        } catch (error) {
          log.warn(`cjenik: list read failed (${error?.message ?? error})`);
        }
      }
      return send(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" }, listPage(lang, list));
    }

    const match = rest.match(/^\/([a-z0-9-]+)\.csv$/);
    if (!match || !NAME.test(match[1])) return send(404, { "Content-Type": "text/plain; charset=utf-8" }, "Not found");
    if (!source) return send(503, { "Content-Type": "text/plain; charset=utf-8" }, "Price list not configured");
    // Only the files the app lists; anything else is never fetched.
    let file;
    try {
      file = (await files()).find((f) => f.slug === match[1]);
    } catch (error) {
      log.warn(`cjenik: list read failed (${error?.message ?? error})`);
      return send(502, { "Content-Type": "text/plain; charset=utf-8" }, "Price list temporarily unavailable");
    }
    if (!file) return send(404, { "Content-Type": "text/plain; charset=utf-8" }, "Not found");

    let upstream;
    try {
      upstream = await fetchImpl(file.url, { headers: { Accept: "text/csv" } });
    } catch (error) {
      log.warn(`cjenik: ${file.url} failed (${error?.message ?? error})`);
      return send(502, { "Content-Type": "text/plain; charset=utf-8" }, "Price list temporarily unavailable");
    }
    const type = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !type.startsWith("text/csv")) {
      log.warn(`cjenik: ${file.url} answered ${upstream.status} ${type}`);
      await upstream.body?.cancel?.();
      return send(502, { "Content-Type": "text/plain; charset=utf-8" }, "Price list temporarily unavailable");
    }
    const headers = { "Content-Type": type, "Cache-Control": "public, max-age=300" };
    const disposition = upstream.headers.get("content-disposition");
    if (disposition) headers["Content-Disposition"] = disposition;
    return send(200, headers, Buffer.from(await upstream.arrayBuffer()));
  };
}

// Started directly (npm start): listen on DigitalOcean's PORT.
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const handler = createHandler({ bookingUrl: process.env.BOOKING_URL ?? process.env.NEXT_PUBLIC_BOOKING_URL });
  const port = Number(process.env.PORT) || 8080;
  createServer((req, res) => {
    handler(req, res).catch((error) => {
      console.error(error);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  }).listen(port, () => console.log(`cjenik relay on :${port}`));
}
