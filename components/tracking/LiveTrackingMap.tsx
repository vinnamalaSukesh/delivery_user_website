'use client'

import { useEffect, useRef } from 'react'
import { useGoogleMapsScript } from '@/hooks/useGoogleMapsScript'

type LatLng = { lat: number; lng: number }

type Props = {
    pickup: LatLng
    drop: LatLng | null
    partnerLocation: LatLng | null
}

export default function LiveTrackingMap({ pickup, drop, partnerLocation }: Props) {
    const ready = useGoogleMapsScript()
    const containerRef = useRef<HTMLDivElement>(null)
    const mapRef = useRef<google.maps.Map | null>(null)
    const partnerMarkerRef = useRef<google.maps.Marker | null>(null)

    // One-time map setup (pickup/drop pins + route line are static for an order).
    useEffect(() => {
        if (!ready || !containerRef.current || mapRef.current) return

        const map = new google.maps.Map(containerRef.current, {
            center: pickup,
            zoom: 13,
            disableDefaultUI: true,
        })
        mapRef.current = map

        new google.maps.Marker({ position: pickup, map, label: 'P', title: 'Restaurant' })
        const bounds = new google.maps.LatLngBounds()
        bounds.extend(pickup)

        if (drop) {
            new google.maps.Marker({ position: drop, map, label: 'D', title: 'Delivery address' })
            new google.maps.Polyline({
                path: [pickup, drop],
                geodesic: true,
                strokeColor: '#111827',
                strokeOpacity: 0.5,
                strokeWeight: 3,
                map,
            })
            bounds.extend(drop)
        }
        map.fitBounds(bounds, 60)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready])

    // Live-updating partner marker, re-runs on every Firebase location push.
    useEffect(() => {
        if (!mapRef.current || !partnerLocation) return

        if (!partnerMarkerRef.current) {
            partnerMarkerRef.current = new google.maps.Marker({
                position: partnerLocation,
                map: mapRef.current,
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor: '#2563eb',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 2,
                },
                title: 'Delivery partner',
            })
        } else {
            partnerMarkerRef.current.setPosition(partnerLocation)
        }
    }, [partnerLocation])

    if (!ready) {
        return (
            <div className="flex h-56 w-full items-center justify-center rounded-xl bg-gray-100 dark:bg-slate-800 text-sm text-gray-400">
                Loading map...
            </div>
        )
    }

    return <div ref={containerRef} className="h-56 w-full rounded-xl overflow-hidden" />
}
