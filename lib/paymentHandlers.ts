import api from "@/components/request"
import { toast } from "sonner"

export type PaymentGateway = 'razorpay' | 'stripe' | 'paypal'

interface PaymentGatewayOptions {
    orderData: any
    currentStoreItems: any[]
    onSuccess: () => void
    onError: (error: string) => void
}

// Dispatches to the payment gateway selected by the admin in config.payment_gateway
export const openPaymentGateway = (gateway: PaymentGateway | undefined, options: PaymentGatewayOptions) => {
    switch (gateway) {
        case 'razorpay':
            openRazorpayWindow(options)
            break
        case 'stripe':
            openStripeWindow(options)
            break
        case 'paypal':
            openPayPalWindow(options)
            break
        default:
            options.onError("No payment gateway configured. Please contact support.")
    }
}

// Shared by all gateways: tells the server the payment succeeded, clears the
// paid-for cart items, and reports back to the caller.
export const finalizePayment = async (
    verifyPayload: Record<string, any>,
    currentStoreItems: any[],
    onSuccess: () => void,
    onError: (error: string) => void
) => {
    try {
        await api.post('/orders/verify-payment', verifyPayload)

        try {
            if (currentStoreItems.length > 0) {
                const payload = {
                    items: currentStoreItems.map((item: any) => ({
                        store: typeof item.store === 'object' ? (item.store._id || item.store.id) : item.store,
                        item: typeof item.item === 'object' ? (item.item._id || item.item.id) : item.item,
                        variant: item.variant,
                        name: item.name,
                        price: item.price,
                        quantity: item.quantity,
                        addons: item.addons || [],
                        metadata: item.metadata || {}
                    }))
                }
                await api.put('/cart/food/remove', payload)
            }
        } catch (error) {
            console.error('Failed to clear cart items:', error)
        }

        toast.success("Payment successful!")
        onSuccess()
    } catch (error) {
        console.error('Payment verification failed:', error)
        onError("Payment verification failed. Please contact support.")
    }
}

export const openRazorpayWindow = ({ orderData, currentStoreItems, onSuccess, onError }: PaymentGatewayOptions) => {
    const options = {
        key: orderData.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY || 'rzp_test_your_key_here',
        amount: orderData.amount, // Amount in paise, provided by the server
        currency: orderData.currency || 'INR',
        name: 'Food Delivery',
        description: 'Order Payment',
        order_id: orderData.razorpay_order_id,
        handler: async function (response: any) {
            await finalizePayment({
                order_id: orderData.order_id, // our internal Order id
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature
            }, currentStoreItems, onSuccess, onError)
        },
        modal: {
            ondismiss: function() {
                toast.error("Payment cancelled")
            }
        },
        theme: {
            color: '#f97316' // brand color
        }
    };

    if (typeof window !== 'undefined' && (window as any).Razorpay) {
        const razorpay = new (window as any).Razorpay(options);
        razorpay.open();
    } else {
        onError("Payment gateway not loaded. Please refresh and try again.")
    }
}

// The Stripe redirect flow leaves the SPA entirely (full-page navigation to
// Stripe's hosted Checkout page and back), so in-memory cart state doesn't
// survive the round trip. We stash what /cart/food/remove needs in
// sessionStorage, keyed by order id, and the stripe-return page reads it back.
export const stripePendingItemsKey = (orderId: string) => `stripe_pending_${orderId}`

export const openStripeWindow = async ({ orderData, currentStoreItems, onSuccess, onError }: PaymentGatewayOptions) => {
    if (!orderData.checkout_url) {
        onError("Stripe payment could not be initialized. Please contact support.")
        return
    }

    sessionStorage.setItem(stripePendingItemsKey(orderData.order_id), JSON.stringify(currentStoreItems))
    window.location.href = orderData.checkout_url
}

const loadPayPalSdk = (clientId: string, currency: string): Promise<any> => {
    return new Promise((resolve, reject) => {
        if (typeof window === 'undefined') {
            reject(new Error('window is not available'))
            return
        }
        if ((window as any).paypal) {
            resolve((window as any).paypal)
            return
        }
        const existing = document.getElementById('paypal-sdk') as HTMLScriptElement | null
        if (existing) {
            existing.addEventListener('load', () => resolve((window as any).paypal))
            existing.addEventListener('error', () => reject(new Error('Failed to load PayPal SDK')))
            return
        }
        const script = document.createElement('script')
        script.id = 'paypal-sdk'
        script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=${encodeURIComponent(currency)}&intent=capture`
        script.onload = () => resolve((window as any).paypal)
        script.onerror = () => reject(new Error('Failed to load PayPal SDK'))
        document.body.appendChild(script)
    })
}

export const openPayPalWindow = async ({ orderData, currentStoreItems, onSuccess, onError }: PaymentGatewayOptions) => {
    const clientId = orderData.client_id || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID
    const paypalOrderId = orderData.paypal_order_id
    const currency = orderData.currency || 'USD'

    if (!clientId || !paypalOrderId) {
        onError("PayPal payment could not be initialized. Please contact support.")
        return
    }

    let paypal: any
    try {
        paypal = await loadPayPalSdk(clientId, currency)
    } catch (error) {
        console.error('Failed to load PayPal SDK:', error)
        onError("Failed to load PayPal. Please refresh and try again.")
        return
    }

    const overlay = document.createElement('div')
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;'
    const modal = document.createElement('div')
    modal.style.cssText = 'background:#fff;border-radius:12px;padding:24px;width:100%;max-width:360px;font-family:system-ui,sans-serif;'
    modal.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
            <h3 style="margin:0;font-size:16px;font-weight:600;color:#111;">Pay with PayPal</h3>
            <button id="paypal-close-btn" type="button" style="border:none;background:none;font-size:20px;line-height:1;cursor:pointer;color:#666;">&times;</button>
        </div>
        <div id="paypal-button-container"></div>
    `
    overlay.appendChild(modal)
    document.body.appendChild(overlay)

    let closed = false
    const cleanup = () => {
        if (closed) return
        closed = true
        document.body.removeChild(overlay)
    }

    const closeBtn = modal.querySelector('#paypal-close-btn') as HTMLButtonElement
    closeBtn.onclick = () => {
        cleanup()
        onError("Payment cancelled")
    }

    paypal.Buttons({
        // Reuse the order the server already created rather than letting the
        // SDK create a new one client-side.
        createOrder: () => Promise.resolve(paypalOrderId),
        onApprove: async (data: any) => {
            await finalizePayment({
                order_id: orderData.order_id,
                paypal_order_id: data.orderID || paypalOrderId
            }, currentStoreItems, () => {
                cleanup()
                onSuccess()
            }, (err) => {
                cleanup()
                onError(err)
            })
        },
        onCancel: () => {
            cleanup()
            onError("Payment cancelled")
        },
        onError: (err: any) => {
            console.error('PayPal error:', err)
            cleanup()
            onError("PayPal payment failed. Please try again.")
        }
    }).render('#paypal-button-container')
}