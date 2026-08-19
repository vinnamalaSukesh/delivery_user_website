'use client'

import { useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { useTranslations } from 'next-intl'
import { useCartStore } from "@/store/cart"
import { finalizePayment, stripePendingItemsKey } from "@/lib/paymentHandlers"

export default function StripeReturnPage() {
    const t = useTranslations('food.checkout')
    const router = useRouter()
    const searchParams = useSearchParams()
    const queryClient = useQueryClient()
    const { setCart } = useCartStore()
    const handled = useRef(false)

    useEffect(() => {
        if (handled.current) return
        handled.current = true

        const status = searchParams.get('status')
        const orderId = searchParams.get('order_id')
        const sessionId = searchParams.get('session_id')

        if (!orderId) {
            router.replace('/food/checkout')
            return
        }

        const pendingItemsKey = stripePendingItemsKey(orderId)

        if (status === 'cancel') {
            sessionStorage.removeItem(pendingItemsKey)
            toast.error(t('toastPaymentCancelled'))
            router.replace('/food/checkout')
            return
        }

        if (status !== 'success' || !sessionId) {
            router.replace('/food/checkout')
            return
        }

        let currentStoreItems: any[] = []
        try {
            currentStoreItems = JSON.parse(sessionStorage.getItem(pendingItemsKey) || '[]')
        } catch {
            currentStoreItems = []
        }

        finalizePayment(
            { order_id: orderId, stripe_session_id: sessionId },
            currentStoreItems,
            () => {
                sessionStorage.removeItem(pendingItemsKey)
                setCart(null)
                queryClient.invalidateQueries({ queryKey: ['get-cart', 'food'] })
                queryClient.invalidateQueries({ queryKey: ['wallet-balance'] })
                router.replace('/food/orders')
            },
            (error: string) => {
                sessionStorage.removeItem(pendingItemsKey)
                toast.error(error || t('toastPaymentVerificationFailed'))
                router.replace('/food/checkout')
            }
        )
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50 dark:bg-slate-950">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-600"></div>
            <p className="text-sm text-gray-500 dark:text-slate-400">{t('verifyingPayment')}</p>
        </div>
    )
}
