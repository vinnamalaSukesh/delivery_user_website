'use client'

import { useEffect, useRef } from 'react'
import { useLocationStore } from '@/store/location'
import { fetchIpLocation } from '@/lib/ipLocation'

// Runs once per app load, mounted in the root layout (not just the landing
// page, so deep links get it too). Two sources race, not in priority order
// but in whichever arrives first vs. most-authoritative:
//  - IP-based lookup: near-instant, zero permission prompt, but only
//    city-level at best - and can be flatly wrong on corporate/office
//    networks whose public IP is registered somewhere else entirely (the
//    actual failure mode that motivated this).
//  - Real device location: requested immediately so the browser's native
//    permission prompt appears right away (this is what Swiggy/Zomato-style
//    apps actually rely on for accuracy, not IP lookup) - but can take a
//    few seconds, or fail/be denied.
// Whichever source currently holds the location, a GPS success always wins
// and overwrites it - never the other way around. Never blocks rendering:
// if GPS fails/denied, the IP-based guess (or nothing) just stays.
export default function LocationBootstrap() {
  const setLocation = useLocationStore((s) => s.setLocation)
  const setBootstrapped = useLocationStore((s) => s.setBootstrapped)
  const gpsSettledRef = useRef(false)

  useEffect(() => {
    fetchIpLocation()
      .then((loc) => {
        if (loc && !gpsSettledRef.current) setLocation(loc, 'ip')
      })
      .finally(() => setBootstrapped())

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          gpsSettledRef.current = true
          setLocation({ lat: position.coords.latitude, lng: position.coords.longitude }, 'gps')
        },
        () => {
          gpsSettledRef.current = true
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
