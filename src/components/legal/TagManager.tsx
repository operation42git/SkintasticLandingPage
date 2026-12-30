"use client";

import { useEffect, type RefObject } from "react";
import { GTM_ID } from "@/config/tracking";
import "@/config/consent";
import { CONSENT_UPDATED_EVENT, getConsent } from "@/lib/consent";
import { createTagManager, type TrackEvent } from "@/lib/tracking";

/**
 * Loads Google Tag Manager on page open with consent denied (advanced consent mode), sends the visitor's choice and
 * pushes the landing's events (brief landing-gtm-events; the rules are in src/lib/tracking.ts). Mounted once in the
 * layout.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const tagManager = createTagManager({
  gtmId: GTM_ID,
  dataLayer: () => (window.dataLayer ??= []),
  loadScript: (src) => {
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  },
  now: () => Date.now(),
});

/** Pushes one event (only while the container is loaded); returns whether it was pushed. */
export function track(event: TrackEvent): boolean {
  if (typeof window === "undefined") return false;
  return tagManager.track(event);
}

// "Once per page view": the keys already sent, kept for the current address.
let seenPath = "";
const seen = new Set<string>();

function trackOnce(key: string, event: TrackEvent): boolean {
  if (window.location.pathname !== seenPath) {
    seenPath = window.location.pathname;
    seen.clear();
  }
  if (seen.has(key)) return true;
  if (!track(event)) return false;
  seen.add(key);
  return true;
}

/**
 * Sends `event` once per page view when the element is at least half in view, with or without consent (Google's tags
 * send it cookieless without consent). Nothing is sent when no container id is set.
 */
export function useViewEvent(ref: RefObject<Element | null>, key: string, event: TrackEvent | null): void {
  const name = event ? JSON.stringify(event) : "";
  useEffect(() => {
    const element = ref.current;
    if (!element || !name || typeof IntersectionObserver === "undefined") return;
    const payload = JSON.parse(name) as TrackEvent;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && trackOnce(key, payload)) {
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, key, name]);
}

export function TagManager() {
  useEffect(() => {
    tagManager.start();
    tagManager.apply(getConsent());
    const onUpdate = () => tagManager.apply(getConsent());
    window.addEventListener(CONSENT_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(CONSENT_UPDATED_EVENT, onUpdate);
  }, []);
  return null;
}
