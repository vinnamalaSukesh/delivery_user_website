/// <reference types="google.maps" />
'use client'

import { useEffect, useRef, useState } from 'react'
import { Crosshair } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'
import { useGoogleMapsScript } from '@/hooks/useGoogleMapsScript'

type LatLng = { lat: number; lng: number }

type Props = {
    value: LatLng | null
    onChange: (position: LatLng) => void
}

// Only used to frame the map before the user has shared or picked a location.
const FALLBACK_CENTER: LatLng = { lat: 18.9716, lng: 77.5946 }

// Browser geolocation is often off by tens to hundreds of metres, so the user
// confirms the spot by dragging the pin or tapping the map. No pin is shown (and
// nothing is reported) until they do - there is deliberately no default location.
export default function LocationPicker({ value, onChange }: Props) {
    const t = useTranslations('food.checkout')
    const ready = useGoogleMapsScript()
    const containerRef = useRef<HTMLDivElement>(null)
    const mapRef = useRef<google.maps.Map | null>(null)
    const markerRef = useRef<google.maps.Marker | null>(null)
    const onChangeRef = useRef(onChange)
    const [locating, setLocating] = useState(false)

    useEffect(() => {
        onChangeRef.current = onChange
    }, [onChange])

    const placeMarker = (position: LatLng) => {
        const map = mapRef.current
        if (!map) return
        if (!markerRef.current) {
            const marker = new google.maps.Marker({ position, map, draggable: true })
            marker.addListener('dragend', () => {
                const p = marker.getPosition()
                if (p) onChangeRef.current({ lat: p.lat(), lng: p.lng() })
            })
            markerRef.current = marker
        } else {
            markerRef.current.setPosition(position)
        }
    }

    useEffect(() => {
        if (!ready || !containerRef.current || mapRef.current) return
        const map = new google.maps.Map(containerRef.current, {
            center: value ?? FALLBACK_CENTER,
            zoom: value ? 17 : 12,
            disableDefaultUI: true,
            zoomControl: true,
            gestureHandling: 'greedy',
        })
        mapRef.current = map
        map.addListener('click', (e: google.maps.MapMouseEvent) => {
            if (!e.latLng) return
            const position = { lat: e.latLng.lat(), lng: e.latLng.lng() }
            placeMarker(position)
            onChangeRef.current(position)
        })
        if (value) placeMarker(value)
        else locate(false) // detect on open so the user starts at their own location
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ready])

    // `manual` = the user pressed the button, so failures deserve an error toast;
    // the automatic attempt on open fails quietly and leaves the map for them to use.
    const locate = (manual: boolean) => {
        if (!('geolocation' in navigator)) {
            if (manual) toast.error(t('toastLocationUnsupported'))
            return
        }
        setLocating(true)
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocating(false)
                const point = { lat: position.coords.latitude, lng: position.coords.longitude }
                mapRef.current?.setCenter(point)
                mapRef.current?.setZoom(17)
                placeMarker(point)
                onChange(point)
            },
            () => {
                setLocating(false)
                if (manual) toast.error(t('toastLocationDenied'))
            },
            { enableHighAccuracy: true, timeout: 15000 }
        )
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('exactLocationLabel')}</label>
                <button
                    type="button"
                    onClick={() => locate(true)}
                    disabled={locating}
                    className="flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700 disabled:opacity-50 transition-colors"
                >
                    <Crosshair size={16} />
                    {locating ? t('locating') : t('useCurrentLocation')}
                </button>
            </div>
            <div
                ref={containerRef}
                className="w-full h-64 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-slate-900"
            />
            <p className={`text-xs ${value ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                {value ? t('exactLocationConfirmed') : t('exactLocationHint')}
            </p>
        </div>
    )
}
