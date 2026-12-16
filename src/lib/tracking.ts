/**
 * Google Tag Manager on the landing page (brief landing-gtm-events, Ivan 2026-11-30), with basic consent mode.
 *
 * Our code decides which events are sent and what they carry; the marketing expert only routes them inside Tag Manager.
 * No personal or health data is ever pushed: no names, e-mails, phones, typed text, treatment or zone names.
 *
 * - `start()` puts consent "default: denied" on the dataLayer, before any Google script.
 * - `apply(consent)` (on load and after `skt:consent-updated`): with analytics or ads allowed it sends the consent update
 *   and then loads the container, once. A later withdrawal sends the update with "denied"; the container stays for the
 *   rest of the visit and its tags respect consent ("Additional consent checks" on each tag).
 * - `track(event)` pushes one of the events below, only while the container is loaded.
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
  /** Pushes the event when the container is loaded; returns whether it was pushed. */
  track(event: TrackEvent): boolean;
  readonly loaded: boolean;
};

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

  return {
    start() {
      if (!enabled || started) return;
      started = true;
      gtag("consent", "default", consentState(null));
    },
    apply(consent) {
      if (!enabled) return;
      if (!started) this.start();
      const allowed = consent !== null && (consent.analytics || consent.ads);
      if (!allowed && !loaded) return;
      const state = consentState(allowed ? consent : null);
      const key = JSON.stringify(state);
      if (key !== lastState) {
        lastState = key;
        gtag("consent", "update", state);
      }
      if (allowed && !loaded) {
        loaded = true;
        env.dataLayer().push({ "gtm.start": env.now(), event: "gtm.js" });
        env.loadScript(containerUrl(env.gtmId.trim()));
      }
    },
    track(event) {
      if (!enabled || !loaded) return false;
      env.dataLayer().push({ ...event });
      return true;
    },
    get loaded() {
      return loaded;
    },
  };
}
