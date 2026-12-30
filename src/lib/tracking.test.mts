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
const DEFAULT = ["consent", "default", { ...DENIED, wait_for_update: 500 }];
const REDACTION = ["set", "ads_data_redaction", true];
const GTM_JS = { "gtm.start": 1000, event: "gtm.js" };
const CONTAINER = "https://www.googletagmanager.com/gtm.js?id=GTM-5VV3VDZZ";

describe("Tag Manager in advanced consent mode", () => {
  it("puts the denied default (wait_for_update 500) and ads_data_redaction first, before any script", () => {
    const { tm, scripts, entries } = setup();
    tm.start();
    assert.deepEqual(entries(), [DEFAULT, REDACTION]);
    assert.equal(scripts.length, 0);
    assert.equal(tm.loaded, false);
  });

  it("without a choice: loads the container once, with every signal denied and no update", () => {
    const { tm, scripts, entries } = setup();
    tm.start();
    tm.apply(null);
    tm.apply(null);
    assert.deepEqual(entries(), [DEFAULT, REDACTION, GTM_JS]);
    assert.deepEqual(scripts, [CONTAINER]);
    assert.equal(tm.loaded, true);
  });

  it("after a rejection: the container loads, nothing is granted", () => {
    const { tm, scripts, entries } = setup();
    tm.start();
    tm.apply({ analytics: false, ads: false });
    assert.deepEqual(entries(), [DEFAULT, REDACTION, GTM_JS]);
    assert.deepEqual(scripts, [CONTAINER]);
  });

  it("never sets url_passthrough", () => {
    const { tm, entries } = setup();
    tm.apply({ analytics: true, ads: true });
    assert.equal(JSON.stringify(entries()).includes("url_passthrough"), false);
  });

  it("a stored choice: the update comes before the container", () => {
    const { tm, scripts, entries } = setup();
    tm.start();
    tm.apply({ analytics: true, ads: false });
    tm.apply({ analytics: true, ads: false });
    assert.deepEqual(entries(), [
      DEFAULT,
      REDACTION,
      [
        "consent",
        "update",
        { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" },
      ],
      GTM_JS,
    ]);
    assert.deepEqual(scripts, [CONTAINER]);
  });

  it("a choice made after the page opened: the update follows, the container does not load again", () => {
    const { tm, scripts, entries } = setup();
    tm.apply(null);
    tm.apply({ analytics: false, ads: true });
    assert.deepEqual(entries().at(-1), [
      "consent",
      "update",
      { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "denied" },
    ]);
    assert.equal(scripts.length, 1);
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
  it("are pushed without consent too, always after the consent default", () => {
    const { tm, entries } = setup();
    assert.equal(tm.track(bookClick("header")), true);
    assert.deepEqual(entries(), [DEFAULT, REDACTION, { event: "book_click", placement: "header", centar: "none" }]);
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
