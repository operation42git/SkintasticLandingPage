/**
 * The partner's short name in a booking address (Skintastic ADR-0078, accepted 2026-11-26): booking pages live at
 * `{booking origin}/{partner}`, e.g. `https://booking.satindesk.com/skintastic-zagreb`; the older
 * `{origin}/book/f/{partner}` still works (it redirects permanently) and is read too.
 *
 * Pure on purpose: `node --test src/lib/booking-url.test.mts` runs it with no environment variables.
 */

/** Characters of a short name: lowercase letters, digits and hyphens (as the app makes them). */
const NAME = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

/** The partner's short name, or null when the address names none (a bare domain, another path, not a URL). */
export function partnerSlugOf(bookingUrl: string): string | null {
  let path: string;
  try {
    path = new URL(bookingUrl).pathname;
  } catch {
    return null;
  }
  const parts = path
    .split("/")
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return "";
      }
    });
  const name =
    parts.length === 1 ? parts[0] : parts.length === 3 && parts[0] === "book" && parts[1] === "f" ? parts[2] : "";
  return NAME.test(name) && name !== "book" ? name : null;
}
