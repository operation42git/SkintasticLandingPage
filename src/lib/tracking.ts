/**
 * Google Tag Manager on the landing page (brief landing-gtm-events, Ivan 2026-11-30), with advanced consent mode
 * (Skintastic brief booking-consent-mode-advanced, Ivan 2026-12-30; the same set-up as the booking pages).
 *
 * Our code decides which events are sent and what they carry; the marketing expert only routes them inside Tag Manager.
 * No personal or health data is ever pushed: no names, e-mails, phones, typed text, treatment or zone names.
 *
 * - `start()` puts consent "default: denied" (all four signals, `wait_for_update: 500`) and `ads_data_redaction: true`
 *   on the dataLayer, before any Google script. No `url_passthrough`.
 * - `apply(consent)` (on load and after `skt:consent-updated`): sends the consent update when the state changed, then
 *   loads the container, once, whatever the choice. Without consent Google's tags run cookieless (denied signals);
 *   a withdrawal sends the update with "denied". Non-Google tags must require consent in Tag Manager ("Require
 *   additional consent", the container check in the brief).
 * - `track(event)` pushes one of the events below, with or without consent (Google's tags send them cookieless).
 *
 * Pure on purpose, like consent.ts: the dataLayer, the script loader and the clock are passed in, so
 * `node --test src/lib/tracking.test.mts` runs it without a browser. `src/components/legal/TagManager.tsx` passes the
 * real ones.
 */

export type ConsentFlags = { readonly analytics: boolean; readonly ads: boolean };

/** Where a booking button sits on the page. */
export type BookPlacement =
  | "header"
  | "hero"
  | "opening"
  | "treatments"
  | "prices"
  | "offers"
  | "locations"
  | "sticky_bar"
  | "footer";
/** Where a phone or WhatsApp link sits on the page. */
export type ContactPlacement = "header" | "contact";

export type TrackEvent =
  | { readonly event: "book_click"; readonly placement: BookPlacement; readonly centar: string }
  | { readonly event: "phone_click"; readonly placement: ContactPlacement }
  | { readonly event: "whatsapp_click"; readonly placement: ContactPlacement }
  | { readonly event: "price_list_view" }
  | { readonly event: "offer_view"; readonly offer_id: string };

// ---- the events, built with exactly their fields -----------------------------------------------------------------

/** `centar`: the studio's slug, or "none" when the link names no studio. */
export function bookClick(placement: BookPlacement, centar?: string): TrackEvent {
  return { event: "book_click", placement, centar: centar?.trim() || "none" };
}

export function phoneClick(placement: ContactPlacement): TrackEvent {
  return { event: "phone_click", placement };
}

export function whatsappClick(placement: ContactPlacement): TrackEvent {
  return { event: "whatsapp_click", placement };
}

export function priceListView(): TrackEvent {
  return { event: "price_list_view" };
}

/** `offerId`: the offer's catalogue code; an offer for all treatments has none and is sent as "all". */
export function offerView(offerId: string | null | undefined): TrackEvent {
  return { event: "offer_view", offer_id: offerId?.trim() || "all" };
}

// ---- consent mode ------------------------------------------------------------------------------------------------

export type ConsentState = {
  ad_storage: "granted" | "denied";
  ad_user_data: "granted" | "denied";
  ad_personalization: "granted" | "denied";
  analytics_storage: "granted" | "denied";
};

/** Analytics → analytics_storage; ads → ad_storage, ad_user_data, ad_personalization. No choice: all denied. */
export function consentState(consent: ConsentFlags | null): ConsentState {
  const ads = consent?.ads ? "granted" : "denied";
  return {
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
    analytics_storage: consent?.analytics ? "granted" : "denied",
  };
}

export function containerUrl(gtmId: string): string {
  return `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
}

export type TagManagerEnv = {
  /** The container id (NEXT_PUBLIC_GTM_ID); empty: nothing is ever pushed or loaded. */
  readonly gtmId: string;
  /** window.dataLayer, created when missing. */
  readonly dataLayer: () => unknown[];
  /** Adds one async <script src> to the page. */
  readonly loadScript: (src: string) => void;
  readonly now: () => number;
};

export type TagManager = {
  start(): void;
  apply(consent: ConsentFlags | null): void;
  /** Pushes the event (after the consent default); returns whether it was pushed (false only without a container id). */
  track(event: TrackEvent): boolean;
  readonly loaded: boolean;
};

/** How long Google's tags wait for the update after the default, in milliseconds. */
export const WAIT_FOR_UPDATE_MS = 500;

export function createTagManager(env: TagManagerEnv): TagManager {
  const enabled = env.gtmId.trim() !== "";
  let started = false;
  let loaded = false;
  let lastState = JSON.stringify(consentState(null));

  // Consent commands must reach the dataLayer as an `arguments` object, exactly as Google's gtag() pushes them.
  const gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    env.dataLayer().push(arguments);
  } as (...args: unknown[]) => void;

  const start = () => {
    if (!enabled || started) return;
    started = true;
    gtag("consent", "default", { ...consentState(null), wait_for_update: WAIT_FOR_UPDATE_MS });
    gtag("set", "ads_data_redaction", true);
  };

  return {
    start,
    apply(consent) {
      if (!enabled) return;
      start();
      const allowed = consent !== null && (consent.analytics || consent.ads);
      const state = consentState(allowed ? consent : null);
      const key = JSON.stringify(state);
      if (key !== lastState) {
        lastState = key;
        gtag("consent", "update", state);
      }
      if (!loaded) {
        loaded = true;
        env.dataLayer().push({ "gtm.start": env.now(), event: "gtm.js" });
        env.loadScript(containerUrl(env.gtmId.trim()));
      }
    },
    track(event) {
      if (!enabled) return false;
      start();
      env.dataLayer().push({ ...event });
      return true;
    },
    get loaded() {
      return loaded;
    },
  };
}
