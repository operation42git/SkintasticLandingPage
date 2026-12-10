// Run: node --test services/cjenik   (no dependency)
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, describe, it } from "node:test";

import { createHandler, partnerOf } from "./server.mjs";

const CSV = "Naziv usluge;Maloprodajna cijena (EUR);Bazna cijena (EUR)\nPazusi;19,90;19,90\n";
const DISPOSITION = 'attachment; filename="cjenik_00000000000_skintastic-zagreb_20261210_1200.csv"';
const calls = [];
let upstream = () => new Response(CSV, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": DISPOSITION } });
const fakeFetch = async (url, init) => {
  calls.push(`${url} ${init?.headers?.Accept ?? ""}`);
  return upstream(url, init);
};
const quiet = { warn() {} };

let base;
let server;
before(async () => {
  const handler = createHandler({ bookingUrl: "https://booking.satindesk.com/skintastic-zagreb", fetchImpl: fakeFetch, log: quiet, cacheMs: 0 });
  server = createServer((req, res) => void handler(req, res));
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

describe("partnerOf", () => {
  it("reads the short and the legacy booking address", () => {
    assert.deepEqual(partnerOf("https://booking.satindesk.com/skintastic-zagreb"), {
      origin: "https://booking.satindesk.com",
      partner: "skintastic-zagreb",
    });
    assert.equal(partnerOf("https://x.app/book/f/skintastic-zagreb").partner, "skintastic-zagreb");
    assert.equal(partnerOf("https://booking.satindesk.com/"), null);
    assert.equal(partnerOf("nope"), null);
  });
});

describe("the partner file", () => {
  for (const path of ["/cjenik/skintastic-zagreb.csv", "/skintastic-zagreb.csv"]) {
    it(`is relayed with the app's type and file name (${path})`, async () => {
      calls.length = 0;
      const res = await fetch(base + path);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("content-type"), "text/csv; charset=utf-8");
      assert.equal(res.headers.get("content-disposition"), DISPOSITION);
      assert.equal(await res.text(), CSV);
      assert.deepEqual(calls, [
        "https://booking.satindesk.com/api/public/franchisees/skintastic-zagreb/cjenik application/json",
        "https://booking.satindesk.com/api/public/franchisees/skintastic-zagreb/cjenik text/csv",
      ]);
    });
  }

  it("is never an open proxy: other names are 404 and only the list is read", async () => {
    calls.length = 0;
    for (const path of ["/cjenik/other.csv", "/cjenik/../x.csv", "/cjenik/Skintastic.csv", "/cjenik/a/b.csv", "/cjenik/x.txt"]) {
      assert.equal((await fetch(base + path)).status, 404, path);
    }
    assert.ok(calls.every((call) => call.endsWith(" application/json")), calls.join(" | "));
  });

  it("answers 502 when the app fails or sends something else", async () => {
    const saved = upstream;
    upstream = () => new Response("<html>", { status: 200, headers: { "content-type": "text/html" } });
    assert.equal((await fetch(base + "/cjenik/skintastic-zagreb.csv")).status, 502);
    upstream = () => new Response("", { status: 500 });
    assert.equal((await fetch(base + "/cjenik/skintastic-zagreb.csv")).status, 502);
    upstream = () => Promise.reject(new Error("down"));
    assert.equal((await fetch(base + "/cjenik/skintastic-zagreb.csv")).status, 502);
    upstream = saved;
  });

  it("refuses other methods", async () => {
    assert.equal((await fetch(base + "/cjenik/skintastic-zagreb.csv", { method: "POST" })).status, 405);
  });
});

describe("the list page", () => {
  it("lists the partner file, in the asked language", async () => {
    const hr = await (await fetch(base + "/cjenik")).text();
    assert.match(hr, /<html lang="hr">/);
    assert.match(hr, /href="\/cjenik\/skintastic-zagreb\.csv"/);
    const de = await (await fetch(base + "/cjenik/?lang=de")).text();
    assert.match(de, /Preisliste/);
  });

  it("says the list is unavailable when the app is down", async () => {
    const saved = upstream;
    upstream = () => new Response("", { status: 503 });
    const page = await (await fetch(base + "/cjenik")).text();
    assert.match(page, /nije dostupan/);
    assert.doesNotMatch(page, /\.csv"/);
    upstream = saved;
  });
});

describe("without a partner in BOOKING_URL", () => {
  it("answers 503 for the file", async () => {
    const handler = createHandler({ bookingUrl: "https://booking.satindesk.com/", fetchImpl: fakeFetch, log: quiet });
    const s = createServer((req, res) => void handler(req, res));
    await new Promise((resolve) => s.listen(0, resolve));
    const res = await fetch(`http://127.0.0.1:${s.address().port}/cjenik/skintastic-zagreb.csv`);
    assert.equal(res.status, 503);
    s.close();
  });
});

describe("the app's list of files (JSON)", () => {
  const ORIGIN = "https://booking.satindesk.com";
  const list = (files) => () =>
    new Response(JSON.stringify({ partner: "skintastic-zagreb", publishedAt: "2027-01-04T08:00:00Z", files }), {
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  const studioCsv = (name) => new Response(`Naziv usluge;Maloprodajna cijena (EUR);Bazna cijena (EUR)\n${name};1;1\n`, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${name}.csv"` },
  });

  it("lists one file per studio and relays each from its fixed address", async () => {
    const saved = upstream;
    const files = list([
      { studio: "skintastic-zapad", name: "Skintastic Zapad", oib: "1", url: `${ORIGIN}/api/public/locations/skintastic-zapad/cjenik` },
      { studio: "skintastic-arena", name: "Skintastic Arena", oib: "1", url: `${ORIGIN}/api/public/locations/skintastic-arena/cjenik` },
      { studio: "evil", name: "Elsewhere", oib: "1", url: "https://evil.example/cjenik" },
    ]);
    upstream = (url, init) => (init?.headers?.Accept === "application/json" ? files() : studioCsv(url.split("/").at(-2)));
    const page = await (await fetch(base + "/cjenik")).text();
    assert.match(page, /href="\/cjenik\/skintastic-zapad\.csv"[^>]*>skintastic Zapad</);
    assert.match(page, /href="\/cjenik\/skintastic-arena\.csv"/);
    assert.doesNotMatch(page, /evil/);
    const res = await fetch(base + "/cjenik/skintastic-arena.csv");
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("content-disposition"), 'attachment; filename="skintastic-arena.csv"');
    assert.equal((await fetch(base + "/cjenik/evil.csv")).status, 404);
    assert.equal((await fetch(base + "/cjenik/skintastic-zagreb.csv")).status, 404);
    upstream = saved;
  });

  it("serves equal lists (studio null) as the partner's file", async () => {
    const saved = upstream;
    const partnerCsv = `${ORIGIN}/api/public/franchisees/skintastic-zagreb/cjenik?format=csv`;
    const files = list([{ studio: null, name: "Za sva prodajna mjesta", oib: "1", url: partnerCsv }]);
    const fetched = [];
    upstream = (url, init) => (init?.headers?.Accept === "application/json" ? files() : (fetched.push(url), studioCsv("sva")));
    const page = await (await fetch(base + "/cjenik")).text();
    assert.match(page, /href="\/cjenik\/skintastic-zagreb\.csv"[^>]*>Cjenik \(CSV\)</);
    assert.equal((await fetch(base + "/cjenik/skintastic-zagreb.csv")).status, 200);
    assert.deepEqual(fetched, [partnerCsv]);
    upstream = saved;
  });

  it("lists nothing when the app has no open studio (404)", async () => {
    const saved = upstream;
    upstream = () => new Response("", { status: 404 });
    assert.match(await (await fetch(base + "/cjenik")).text(), /nije dostupan/);
    upstream = saved;
  });
});
