// Free, keyless, CORS-enabled IP geolocation - the industry-standard
// non-blocking fallback real delivery apps use to show a plausible default
// location with zero permission prompt. Approximate (city-level), not
// precise - precise GPS stays a separate, user-triggered upgrade.
export async function fetchIpLocation(): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch('https://ipapi.co/json/')
    if (!res.ok) return null
    const data = await res.json()
    if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') return null
    return { lat: data.latitude, lng: data.longitude }
  } catch {
    return null
  }
}
