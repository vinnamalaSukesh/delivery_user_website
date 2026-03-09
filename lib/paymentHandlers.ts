import api from "@/components/request"
import { toast } from "sonner"

interface RazorpayOptions {
    orderData: any
    currentStoreItems: any[]
    onSuccess: () => void
    onError: (error: string) => void
}

export const openRazorpayWindow = ({ orderData, currentStoreItems, onSuccess, onError }: RazorpayOptions) => {
    const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY || 'rzp_test_your_key_here',
        amount: orderData.final_price * 100, // Amount in paise
        currency: 'INR',
        name: 'Food Delivery',
        description: 'Order Payment',
        order_id: orderData.razorpay_order_id,
        handler: async function (response: any) {
            try {
                // Payment successful - verify and update order
                const verifyPayload = {
                    order_id: orderData.id || orderData._id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_signature: response.razorpay_signature
                }
                
                await api.post('/orders/verify-payment', verifyPayload)
                
                // Clear cart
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

// Placeholder for Stripe integration
export const openStripeWindow = (options: any) => {
    // To be implemented
    console.log('Stripe payment handler', options)
}

// Placeholder for PayPal integration
export const openPayPalWindow = (options: any) => {
    // To be implemented
    console.log('PayPal payment handler', options)
}
