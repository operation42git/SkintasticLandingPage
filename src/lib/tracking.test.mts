// Run: node --test src/lib/tracking.test.mts   (Node 22.18 or later; no dependency)
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  bookClick,
  consentState,
  containerUrl,
  createTagManager,
  offerView,
  phoneClick,
  priceListView,
  whatsappClick,
} from "./tracking.ts";

function setup(gtmId = "GTM-5VV3VDZZ") {
  const dataLayer: unknown[] = [];
  const scripts: string[] = [];
  const tm = createTagManager({
    gtmId,
    dataLayer: () => dataLayer,
    loadScript: (src) => scripts.push(src),
    now: () => 1000,
  });
  // gtag() pushes `arguments` objects; compare them as plain arrays.
  const entries = () =>
    dataLayer.map((entry) =>
      Object.prototype.toString.call(entry) === "[object Arguments]" ? Array.from(entry as ArrayLike<unknown>) : entry,
    );
  return { tm, dataLayer, scripts, entries };
}

const DENIED = consentState(null);
const GTM_REQUEST = /googletagmanager\.com/;

describe("Tag Manager loads only after consent", () => {
  it("puts consent default denied first, and loads nothing without a choice", () => {
    const { tm, scripts, entries } = setup();
    tm.start();
    tm.apply(null);
    assert.deepEqual(entries(), [["consent", "default", DENIED]]);
    assert.equal(scripts.length, 0);
    assert.equal(tm.loaded, false);
  });

  it("loads nothing when the visitor rejected both analytics and ads", () => {
    const { tm, scripts, entries } = setup();
    tm.start();
    tm.apply({ analytics: false, ads: false });
    assert.equal(scripts.filter((s) => GTM_REQUEST.test(s)).length, 0);
    assert.deepEqual(entries(), [["consent", "default", DENIED]]);
  });

  it("after analytics consent: one update, then the container, once", () => {
    const { tm, scripts, entries } = setup();
    tm.start();
    tm.apply({ analytics: true, ads: false });
    tm.apply({ analytics: true, ads: false });
    assert.deepEqual(entries(), [
      ["consent", "default", DENIED],
      [
        "consent",
        "update",
        { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" },
      ],
      { "gtm.start": 1000, event: "gtm.js" },
    ]);
    assert.deepEqual(scripts, ["https://www.googletagmanager.com/gtm.js?id=GTM-5VV3VDZZ"]);
  });

  it("ads consent grants the three ad signals", () => {
    const { tm, entries } = setup();
    tm.apply({ analytics: false, ads: true });
    assert.deepEqual(entries()[1], [
      "consent",
      "update",
      { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "denied" },
    ]);
  });

  it("a withdrawal sends the denied update and does not load again", () => {
    const { tm, scripts, entries } = setup();
    tm.apply({ analytics: true, ads: true });
    tm.apply({ analytics: false, ads: false });
    tm.apply(null);
    const all = entries();
    assert.deepEqual(all[all.length - 1], ["consent", "update", DENIED]);
    assert.equal(all.filter((e) => Array.isArray(e) && e[1] === "update").length, 2);
    assert.equal(scripts.length, 1);
  });

  it("an empty NEXT_PUBLIC_GTM_ID: nothing is pushed or loaded", () => {
    const { tm, dataLayer, scripts } = setup("");
    tm.start();
    tm.apply({ analytics: true, ads: true });
    assert.equal(tm.track(priceListView()), false);
    assert.equal(dataLayer.length, 0);
    assert.equal(scripts.length, 0);
  });

  it("encodes the id in the container address", () => {
    assert.equal(containerUrl("GTM-A&B"), "https://www.googletagmanager.com/gtm.js?id=GTM-A%26B");
  });
});

describe("events", () => {
  it("are not pushed before the container is loaded", () => {
    const { tm, entries } = setup();
    tm.start();
    assert.equal(tm.track(bookClick("header")), false);
    assert.equal(entries().length, 1);
  });

  it("carry exactly their fields", () => {
    const { tm, dataLayer } = setup();
    tm.apply({ analytics: true, ads: false });
    const before = dataLayer.length;
    for (const event of [
      bookClick("hero", "skintastic-zapad"),
      bookClick("sticky_bar"),
      phoneClick("header"),
      whatsappClick("contact"),
      priceListView(),
      offerView("alc_underarms"),
      offerView(null),
    ]) {
      assert.equal(tm.track(event), true);
    }
    assert.deepEqual(dataLayer.slice(before), [
      { event: "book_click", placement: "hero", centar: "skintastic-zapad" },
      { event: "book_click", placement: "sticky_bar", centar: "none" },
      { event: "phone_click", placement: "header" },
      { event: "whatsapp_click", placement: "contact" },
      { event: "price_list_view" },
      { event: "offer_view", offer_id: "alc_underarms" },
      { event: "offer_view", offer_id: "all" },
    ]);
  });
});
