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
  calls.push(url);
  return upstream(url, init);
};
const quiet = { warn() {} };

let base;
let server;
before(async () => {
  const handler = createHandler({ bookingUrl: "https://booking.satindesk.com/skintastic-zagreb", fetchImpl: fakeFetch, log: quiet });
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
      assert.deepEqual(calls, ["https://booking.satindesk.com/api/public/franchisees/skintastic-zagreb/cjenik"]);
    });
  }

  it("is never an open proxy: other names are 404 and never fetched", async () => {
    calls.length = 0;
    for (const path of ["/cjenik/other.csv", "/cjenik/../x.csv", "/cjenik/Skintastic.csv", "/cjenik/a/b.csv", "/cjenik/x.txt"]) {
      assert.equal((await fetch(base + path)).status, 404, path);
    }
    assert.equal(calls.length, 0);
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
