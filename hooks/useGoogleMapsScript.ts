'use client'

import { useEffect, useState } from 'react'

declare global {
    interface Window {
        google?: typeof google
        __googleMapsCallbacks__?: (() => void)[]
    }
}

const SCRIPT_ID = 'google-maps-js-api'

// Loads the Google Maps JavaScript API once per page, no matter how many
// components ask for it - later callers just wait for the same load to finish.
export function useGoogleMapsScript(): boolean {
    const [ready, setReady] = useState(() => typeof window !== 'undefined' && Boolean(window.google?.maps))

    useEffect(() => {
        if (ready) return
        if (window.google?.maps) {
            setReady(true)
            return
        }

        window.__googleMapsCallbacks__ = window.__googleMapsCallbacks__ || []
        window.__googleMapsCallbacks__.push(() => setReady(true))

        if (document.getElementById(SCRIPT_ID)) return

        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
        if (!apiKey) return

        ;(window as any).__onGoogleMapsLoaded__ = () => {
            window.__googleMapsCallbacks__?.forEach((cb) => cb())
            window.__googleMapsCallbacks__ = []
        }

        const script = document.createElement('script')
        script.id = SCRIPT_ID
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=__onGoogleMapsLoaded__`
        script.async = true
        document.head.appendChild(script)
    }, [ready])

    return ready
}
