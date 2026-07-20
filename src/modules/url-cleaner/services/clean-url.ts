/**
 * Default list of tracking query parameters to strip. Kept mutable /
 * exported so future modules or user settings could extend it, but the
 * module always ships with this baseline.
 */
export const DEFAULT_TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "ref",
  "mc_cid",
  "mc_eid"
] as const;

/**
 * Removes tracking query parameters from a URL string.
 * Returns the original string unchanged if it isn't a valid absolute URL.
 */
export function cleanUrl(
  input: string,
  trackingParams: readonly string[] = DEFAULT_TRACKING_PARAMS
): string {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return input; // not a valid absolute URL, leave untouched
  }

  const paramSet = new Set(trackingParams.map((p) => p.toLowerCase()));
  const keysToDelete: string[] = [];
  for (const key of url.searchParams.keys()) {
    if (paramSet.has(key.toLowerCase())) keysToDelete.push(key);
  }
  keysToDelete.forEach((key) => url.searchParams.delete(key));

  // Strip a now-trailing "?" if no params remain.
  const result = url.toString();
  return result.endsWith("?") ? result.slice(0, -1) : result;
}

/** True if cleaning the URL would actually change it. */
export function hasTrackingParams(input: string, trackingParams: readonly string[] = DEFAULT_TRACKING_PARAMS): boolean {
  return cleanUrl(input, trackingParams) !== input;
}
