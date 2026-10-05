// Free, keyless, CORS-enabled IP geolocation - the industry-standard
// non-blocking fallback real delivery apps use to show a plausible default
// location with zero permission prompt. Approximate (city-level), not
// precise - precise GPS stays the primary, more accurate source.
export type IpLocationResult =
  | { ok: true; location: { lat: number; lng: number } }
  | { ok: false; error: string }

export async function fetchIpLocation(): Promise<IpLocationResult> {
  try {
    const res = await fetch('https://ipapi.co/json/')
    if (!res.ok) return { ok: false, error: `ipapi.co returned HTTP ${res.status}` }
    const data = await res.json()
    if (data?.error) return { ok: false, error: `ipapi.co error: ${data.reason || data.error}` }
    if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
      return { ok: false, error: 'ipapi.co response had no latitude/longitude' }
    }
    return { ok: true, location: { lat: data.latitude, lng: data.longitude } }
  } catch (err) {
    // Most commonly: an ad blocker/privacy extension blocking the request,
    // or no network - fetch() throws rather than resolving in that case.
    return { ok: false, error: err instanceof Error ? err.message : 'Network request failed' }
  }
}
