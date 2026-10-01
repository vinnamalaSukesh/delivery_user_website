'use client'

import { useEffect } from 'react'
import { useLocationStore } from '@/store/location'
import { fetchIpLocation } from '@/lib/ipLocation'

// Silently resolves an approximate (IP-based) location once per app load -
// no permission prompt, never blocks rendering, and never shows anything
// itself. Mounted once in the root layout so it covers every entry page,
// not just the landing page. Precise GPS is a separate, user-triggered
// upgrade - see useLocationStore.requestPreciseLocation.
export default function LocationBootstrap() {
  const setLocation = useLocationStore((s) => s.setLocation)
  const setBootstrapped = useLocationStore((s) => s.setBootstrapped)

  useEffect(() => {
    fetchIpLocation()
      .then((loc) => {
        if (loc) setLocation(loc, 'ip')
      })
      .finally(() => setBootstrapped())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
