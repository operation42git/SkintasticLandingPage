// Run: node --test src/lib/opening.test.mts   (Node 22.18 or later; no dependency)
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { OPENING, endOfDayZagreb, openingUtm, visibleOpeningOffers } from "./opening.ts";

const ids = (now: string) => visibleOpeningOffers(new Date(now)).map((offer) => offer.id);

describe("visibleOpeningOffers", () => {
  it("shows both offers before the opening and in the first week", () => {
    assert.deepEqual(ids("2026-12-16T12:00:00+01:00"), ["supergirl", "pazusi"]);
    assert.deepEqual(ids("2027-01-04T09:00:00+01:00"), ["supergirl", "pazusi"]);
    assert.deepEqual(ids("2027-01-10T23:59:00+01:00"), ["supergirl", "pazusi"]);
  });

  it("drops Supergirl after 10 January, Zagreb time", () => {
    assert.deepEqual(ids("2027-01-11T00:00:00+01:00"), ["pazusi"]);
    // 23:30 UTC on the 10th is already the 11th in Zagreb.
    assert.deepEqual(ids("2027-01-10T23:30:00Z"), ["pazusi"]);
  });

  it("shows nothing after 31 January", () => {
    assert.deepEqual(ids("2027-01-31T23:59:00+01:00"), ["pazusi"]);
    assert.deepEqual(ids("2027-02-01T00:00:00+01:00"), []);
  });

  it("hides an offer with a malformed date", () => {
    assert.deepEqual(visibleOpeningOffers(new Date(), [{ id: "pazusi", code: "x", until: "31.1.2027" }]), []);
    assert.ok(Number.isNaN(endOfDayZagreb("2027-1-31")));
  });
});

describe("openingUtm", () => {
  it("names the landing, the campaign and the offer", () => {
    assert.deepEqual(openingUtm("supergirl"), {
      utm_source: "landing",
      utm_campaign: "otvorenje-arena",
      utm_content: "supergirl",
    });
  });

  it("links Arena with the confirmed codes", () => {
    assert.equal(OPENING.centar, "skintastic-arena");
    assert.deepEqual(
      OPENING.offers.map((offer) => offer.code),
      ["pkg_supergirl_f", "alc_underarms"],
    );
  });
});
