// Run: node --test src/lib/booking-url.test.mts   (Node 22.18 or later; no dependency)
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { partnerSlugOf } from "./booking-url.ts";

describe("partnerSlugOf", () => {
  it("reads the short form (production since ADR-0078)", () => {
    assert.equal(partnerSlugOf("https://booking.satindesk.com/skintastic-zagreb"), "skintastic-zagreb");
    assert.equal(partnerSlugOf("https://booking.satindesk.com/skintastic-zagreb/"), "skintastic-zagreb");
    assert.equal(
      partnerSlugOf("https://booking.satindesk.com/skintastic-zagreb?centar=skintastic-zapad"),
      "skintastic-zagreb",
    );
  });

  it("reads the legacy /book/f/{slug} form", () => {
    assert.equal(
      partnerSlugOf("https://skintastic-staging-9qg88.ondigitalocean.app/book/f/skintastic-zagreb"),
      "skintastic-zagreb",
    );
    assert.equal(partnerSlugOf("http://localhost:5173/book/f/test/"), "test");
  });

  it("names no partner otherwise", () => {
    for (const url of [
      "https://booking.satindesk.com",
      "https://booking.satindesk.com/",
      "https://booking.satindesk.com/book",
      "https://booking.satindesk.com/book/f",
      "https://booking.satindesk.com/book/f/a/b",
      "https://booking.satindesk.com/a/b",
      "https://booking.satindesk.com/Skintastic Zagreb",
      "not a url",
    ]) {
      assert.equal(partnerSlugOf(url), null, url);
    }
  });
});
