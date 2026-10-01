'use client'

import { useEffect, useState } from 'react'
import { Navigation } from 'lucide-react'
import api from '@/components/request'
import { isFirebaseConfigured, signInToFirebase, watchTracking } from '@/lib/firebase'
import LiveTrackingMap from './LiveTrackingMap'

type TrackingNode = {
    restaurant: { name: string; lat: number; lng: number }
    drop: { address: string | null; lat: number | null; lng: number | null }
    status: 'assigned' | 'out_for_delivery'
    location: { lat: number; lng: number; updated_at: string } | null
}

const STATUS_LABEL: Record<TrackingNode['status'], string> = {
    assigned: 'Delivery partner is heading to the restaurant',
    out_for_delivery: 'Your order is on the way',
}

export default function LiveTrackingPanel({ restaurantOrderId }: { restaurantOrderId: string }) {
    const [tracking, setTracking] = useState<TrackingNode | null>(null)
    const [debug, setDebug] = useState<string | null>(null)

    useEffect(() => {
        if (!isFirebaseConfigured) {
            setDebug('Live tracking unavailable - Firebase is not configured')
            return
        }
        let unsubscribe: (() => void) | undefined

        api.get('/auth/firebase-token')
            .then(async (res) => {
                const token = res.data?.firebase_token
                if (!token) {
                    setDebug('No firebase token returned (backend Firebase not configured?)')
                    return
                }
                await signInToFirebase(token)
                unsubscribe = watchTracking(
                    restaurantOrderId,
                    (data) => setTracking(data as TrackingNode | null),
                    (err) => setDebug(`Live tracking read failed: ${err.message}`),
                )
            })
            .catch(() => setDebug('Could not start live tracking for this order'))

        return () => unsubscribe?.()
    }, [restaurantOrderId])

    if (!tracking) {
        return debug ? <p className="text-xs text-gray-400 mt-2">{debug}</p> : null
    }

    return (
        <div className="mt-4 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="px-4 py-3 bg-blue-50 dark:bg-blue-900/20 flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-300">
                <Navigation className="w-4 h-4" />
                {STATUS_LABEL[tracking.status]}
            </div>
            <LiveTrackingMap
                pickup={{ lat: tracking.restaurant.lat, lng: tracking.restaurant.lng }}
                drop={tracking.drop.lat !== null && tracking.drop.lng !== null ? { lat: tracking.drop.lat, lng: tracking.drop.lng } : null}
                partnerLocation={tracking.location ? { lat: tracking.location.lat, lng: tracking.location.lng } : null}
            />
        </div>
    )
}
