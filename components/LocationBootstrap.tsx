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
// if both fail, ipError/gpsError are recorded (see store/location.ts) so
// /food can show *why* instead of a silent blank.
export default function LocationBootstrap() {
  const setLocation = useLocationStore((s) => s.setLocation)
  const setBootstrapped = useLocationStore((s) => s.setBootstrapped)
  const setIpError = useLocationStore((s) => s.setIpError)
  const setGpsError = useLocationStore((s) => s.setGpsError)
  const gpsSettledRef = useRef(false)

  useEffect(() => {
    fetchIpLocation()
      .then((result) => {
        if (result.ok) {
          if (!gpsSettledRef.current) setLocation(result.location, 'ip')
        } else {
          setIpError(result.error)
        }
      })
      .finally(() => setBootstrapped())

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          gpsSettledRef.current = true
          setLocation({ lat: position.coords.latitude, lng: position.coords.longitude }, 'gps')
        },
        (error) => {
          gpsSettledRef.current = true
          setGpsError(error)
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      )
    } else {
      gpsSettledRef.current = true
      setGpsError('Geolocation API not available in this browser')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
