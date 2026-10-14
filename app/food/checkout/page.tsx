'use client'

import { useCartStore } from "@/store/cart"
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query"
import api from "@/components/request"
import { Minus, Plus, ArrowLeft, MapPin, Check, Plus as PlusIcon, Clock, TicketPercent, Wallet as WalletIcon, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useState, useMemo, useEffect } from "react"
import Script from "next/script"
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { openPaymentGateway, type PaymentGateway } from "@/lib/paymentHandlers";
import { useConfigStore } from "@/store/config";
import { useAuthStore } from "@/store/auth";
import { useTranslations } from 'next-intl';
import LocationPicker from "@/components/LocationPicker";

export default function CheckoutPage() {
    const t = useTranslations('food.checkout')
    const { cart, setCart } = useCartStore()
    const { config } = useConfigStore()
    const paymentGateway = config?.payment_gateway as PaymentGateway | undefined
    const gatewayLabel = (gateway: string) => {
        const labels: Record<string, string> = {
            razorpay: t('gatewayRazorpay'),
            stripe: t('gatewayCard'),
            paypal: t('gatewayPaypal'),
        }
        return labels[gateway] || gateway
    }
    const router = useRouter()
    const queryClient = useQueryClient()
    const [step, setStep] = useState(1)
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
    const [paymentMethod, setPaymentMethod] = useState('cash')
    const [orderType, setOrderType] = useState('delivery')
    const [pickupTimeOption, setPickupTimeOption] = useState('asap')
    const [customPickupTime, setCustomPickupTime] = useState<Date | null>(null)
    const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null)
    const [showNewAddressForm, setShowNewAddressForm] = useState(false)
    // Who the rider contacts for this delivery - the buyer's own number unless changed (e.g. a gift).
    const authUser = useAuthStore((s) => s.user)
    const [contactName, setContactName] = useState('')
    const [contactPhone, setContactPhone] = useState('')
    useEffect(() => {
        if (authUser?.phone && !contactPhone) setContactPhone(authUser.phone)
    }, [authUser?.phone])
    const [newAddress, setNewAddress] = useState<{
        full_address: string, landmark: string, city: string, state: string, pincode: string,
        location: { long: number, lat: number } | null, is_default: boolean
    }>({
        full_address: '',
        landmark: '',
        city: '',
        state: '',
        pincode: '',
        location: null, // set only once the user confirms the pin on the map
        is_default: true
    })
    
    // Group items by store
    const storeItems = cart?.items?.reduce((acc: any, item: any) => {
        const storeId = typeof item.store === 'object' ? (item.store._id || item.store.id) : item.store
        const storeName = typeof item.store === 'object' ? item.store.name : t('unnamedStore')
        if (!acc[storeId]) {
            acc[storeId] = {
                id: storeId,
                name: storeName,
                items: []
            }
        }
        acc[storeId].items.push(item)
        return acc
    }, {}) || {}

    const stores = Object.values(storeItems) as any[]
    const activeStoreId = selectedStoreId && storeItems[selectedStoreId] ? selectedStoreId : (stores.length > 0 ? stores[0].id : null)
    const currentStoreItems = activeStoreId ? storeItems[activeStoreId].items : []

    const subtotal = currentStoreItems.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0) || 0
    const deliveryFee = orderType === 'delivery' ? 40 : 0
    const platformFee = 10

    const [selectedCoupon, setSelectedCoupon] = useState<any>(null)
    const [nearbyRegions, setNearbyRegions] = useState<{ id: string, name: string, code: string }[]>([])
    const [locationStatus, setLocationStatus] = useState<'idle' | 'detecting' | 'detected' | 'denied' | 'unsupported' | 'no-match'>('idle')

    const detectLocationMutation = useMutation({
        mutationFn: (coords: { latitude: number, longitude: number }) => api.post('/coupons/nearby-region', coords),
        onSuccess: (data) => {
            const regions = Array.isArray(data?.data?.regions) ? data.data.regions : []
            setNearbyRegions(regions)
            setLocationStatus(regions.length > 0 ? 'detected' : 'no-match')
        },
        onError: () => {
            setLocationStatus('no-match')
            toast.error(t('toastLocationResolveError'))
        }
    })

    const handleDetectLocation = () => {
        if (!('geolocation' in navigator)) {
            setLocationStatus('unsupported')
            return
        }
        setLocationStatus('detecting')
        navigator.geolocation.getCurrentPosition(
            (position) => {
                detectLocationMutation.mutate({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                })
            },
            () => {
                setLocationStatus('denied')
                toast.error(t('toastLocationDenied'))
            }
        )
    }

    const { data: couponsData } = useQuery({
        queryKey: ['coupons-available', activeStoreId, nearbyRegions.map(r => r.id).join(',')],
        queryFn: () => api.post('/coupons/available', {
            ...(activeStoreId ? { restaurants: [activeStoreId] } : {}),
            ...(nearbyRegions.length > 0 ? { regions: nearbyRegions.map(r => r.id) } : {})
        }),
        enabled: !!activeStoreId,
        staleTime: 1000 * 60 * 2,
        gcTime: 1000 * 60 * 5,
    })
    const availableCoupons = Array.isArray(couponsData?.data) ? couponsData.data : []

    const couponDiscount = useMemo(() => {
        if (!selectedCoupon) return 0
        if (subtotal < (selectedCoupon.min_order_value || 0)) return 0
        if (selectedCoupon.discount_type === 'PERCENTAGE') {
            let discount = subtotal * (selectedCoupon.discount_value / 100)
            if (selectedCoupon.max_discount_amount) discount = Math.min(discount, selectedCoupon.max_discount_amount)
            return Math.round(discount)
        }
        if (selectedCoupon.discount_type === 'FLAT_AMOUNT') {
            return Math.min(selectedCoupon.discount_value, subtotal)
        }
        if (selectedCoupon.discount_type === 'FREE_DELIVERY') {
            return deliveryFee
        }
        return 0
    }, [selectedCoupon, subtotal, deliveryFee])

    const isCouponEligible = (coupon: any) => subtotal >= (coupon.min_order_value || 0)

    // Deselect the coupon if the cart changes and it's no longer eligible
    useEffect(() => {
        if (selectedCoupon && !isCouponEligible(selectedCoupon)) {
            setSelectedCoupon(null)
        }
    }, [subtotal])

    const { data: walletData } = useQuery({
        queryKey: ['wallet-balance'],
        queryFn: () => api.get('/coupons/wallet'),
        staleTime: 1000 * 60,
        gcTime: 1000 * 60 * 5,
    })
    const walletBalance = walletData?.data?.balance || 0

    const [useWalletBalance, setUseWalletBalance] = useState(false)

    const amountAfterCoupon = Math.max(0, subtotal + deliveryFee + platformFee - couponDiscount)
    const walletAmountUsed = useWalletBalance ? Math.min(walletBalance, amountAfterCoupon) : 0

    // Turn off wallet usage if the balance is no longer available
    useEffect(() => {
        if (useWalletBalance && walletBalance <= 0) {
            setUseWalletBalance(false)
        }
    }, [walletBalance])

    const total = Math.max(0, amountAfterCoupon - walletAmountUsed)

    const minPickupTime = useMemo(() => {
        const maxPrepTime = currentStoreItems.reduce((max: number, item: any) => {
             const prepTime = (typeof item.item === 'object' ? item.preparation_time : 0) || 0
             return Math.max(max, prepTime)
        }, 0)
        const now = new Date()
        return new Date(now.getTime() + (15 + maxPrepTime) * 60000)
    }, [currentStoreItems])

    const { data: addressesData } = useQuery({
        queryKey: ['addresses'],
        queryFn: () => api.get('/address/'),
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: 1,
    })
    const addresses = addressesData?.data || []

    const createAddressMutation = useMutation({
        mutationFn: (payload: any) => api.post('/address/', payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] })
            setShowNewAddressForm(false)
            setNewAddress({
                full_address: '',
                landmark: '',
                city: '',
                state: '',
                pincode: '',
                location: null,
                is_default: false
            })
            toast.success(t('toastAddressAdded'))
        },
        onError: (error) => {
            console.error('Failed to add address:', error)
            toast.error(t('toastAddressAddFailed'))
        }
    })

    const cartMutation = useMutation({
        mutationFn: ({ type, item }: { type: 'update' | 'remove', item: any }) => api.put(`/cart/food/${type}`, item),
        onSuccess: (data) => {
            setCart(data.data);
            queryClient.invalidateQueries({queryKey: ['get-cart', 'food']});
        },
        onError: (error) => {
            console.error('Failed to update cart:', error);
            toast.error(t('toastCartUpdateFailed'));
        }
    });

    const handleUpdateQuantity = (cartItem: any, newQuantity: number) => {
        const itemId = typeof cartItem.item === 'object' ? cartItem.item.id : cartItem.item;
        const storeId = typeof cartItem.store === 'object' ? cartItem.store.id : cartItem.store;

        const payload = {
            store: storeId,
            item: itemId,
            variant: cartItem.variant,
            name: cartItem.name,
            price: cartItem.price,
            quantity: newQuantity,
            addons: cartItem.addons || [],
            metadata: cartItem.metadata || {}
        }

        if (newQuantity <= 0) {
            cartMutation.mutate({ type: 'remove', item: payload });
        } else {
            cartMutation.mutate({ type: 'update', item: payload });
        }
    }

    const orderMutation = useMutation({
        mutationFn: (payload: any) => api.post('/orders/create', payload),
        onSuccess: async (data) => {
            // If online payment, open the Razorpay gateway
            if (paymentMethod === 'online' && data.data.payment_required) {
                openPaymentGateway(paymentGateway, {
                    orderData: data.data,
                    currentStoreItems,
                    onSuccess: () => {
                        setCart(null);
                        queryClient.invalidateQueries({queryKey: ['get-cart', 'food']});
                        queryClient.invalidateQueries({queryKey: ['wallet-balance']});
                        router.push('/food/orders')
                    },
                    onError: (error: string) => {
                        toast.error(error)
                    }
                })
                return
            }
            
            // For COD, proceed with cart clearing and redirect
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
            setCart(null);
            queryClient.invalidateQueries({queryKey: ['get-cart', 'food']});
            queryClient.invalidateQueries({queryKey: ['wallet-balance']});
            router.push('/food/orders')
        },
        onError: (error) => {
            console.error('Failed to place order:', error);
            toast.error(t('toastOrderFailed'));
        }
    });

    const handlePlaceOrder = () => {
        if (orderType === 'delivery' && !selectedAddressId) {
            toast.error(t('toastSelectAddress'))
            return
        }

        if (orderType === 'delivery' && !/^\+?\d{7,15}$/.test(contactPhone.trim())) {
            toast.error(t('toastInvalidContact'))
            return
        }

        if (orderType === 'take_away' && pickupTimeOption === 'custom') {
            if (!customPickupTime || customPickupTime < minPickupTime) {
                toast.error(t('toastSelectPickupTime'))
                return
            }
        }

        let finalPickupTime = null
        if (orderType === 'take_away') {
            if (pickupTimeOption === 'asap') {
                finalPickupTime = minPickupTime.toISOString()
            } else {
                finalPickupTime = customPickupTime?.toISOString()
            }
        }

        const orderItems = currentStoreItems.map((item: any) => ({
            item: typeof item.item === 'object' ? (item.item._id || item.item.id) : item.item,
            name: item.name,
            variant: item.variant,
            price: item.price,
            quantity: item.quantity,
            addons: item.addons || [],
            metadata: item.metadata || {}
        }))

        const payload = {
            order_type: orderType,
            order_for: cart?.type,
            payment_method: paymentMethod,
            transaction_id: null,
            items: orderItems,
            items_price: subtotal,
            delivery_fee: deliveryFee,
            tax_fee: 0,
            platform_fee: platformFee,
            coupons_discount: couponDiscount,
            wallet_amount_used: walletAmountUsed,
            total_price: total,
            final_price: total,
            address_id: orderType === 'delivery' ? selectedAddressId : null,
            contact_name: orderType === 'delivery' ? contactName.trim() || null : null,
            contact_phone: orderType === 'delivery' ? contactPhone.trim() : null,
            pickup_time: finalPickupTime,
            instructions: '',
        }
        orderMutation.mutate(payload)
    }
    
    if (!cart || !cart.items || cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 w-full dark:bg-slate-950 flex flex-col items-center justify-center p-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t('cartEmptyTitle')}</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-6">{t('cartEmptySubtitle')}</p>
                <button
                    onClick={() => router.push('/')}
                    className="px-6 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-colors"
                >
                    {t('browseRestaurants')}
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen w-full flex flex-col items-start justify-start bg-gray-50 dark:bg-slate-950 py-32 pt-15">
            <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
            <div className="w-full mx-auto p-4 md:p-6 lg:p-8">
                <div className="flex items-center gap-4 mb-6">
                    <button onClick={() => step === 2 ? setStep(1) : router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                        <ArrowLeft size={24} className="text-gray-700 dark:text-gray-200" />
                    </button>
                    <h1 className="text-2xl font-black text-gray-900 dark:text-white">{step === 1 ? t('headerCheckout') : t('headerDeliveryDetails')}</h1>
                </div>

                {step === 1 ? (
                    <div className="grid gap-6">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                        {stores.length > 1 && (
                            <div className="mb-6">
                                <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">{t('selectRestaurant')}</h2>
                                <div className="flex flex-wrap gap-3">
                                    {stores.map((store: any) => (
                                        <label key={store.id} className={`flex items-center gap-2 px-4 py-2 rounded-xl border cursor-pointer transition-all ${activeStoreId === store.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>
                                            <input 
                                                type="radio" 
                                                name="store" 
                                                checked={activeStoreId === store.id}
                                                onChange={() => setSelectedStoreId(store.id)}
                                                className="hidden"
                                            />
                                            <span className="font-bold">{store.name}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="mb-6">
                            <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">{t('orderType')}</h2>
                            <div className="flex gap-4">
                                <select
                                    value={orderType}
                                    onChange={(e) => setOrderType(e.target.value)}
                                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                >
                                    <option value="delivery">{t('orderTypeDelivery')}</option>
                                    <option value="take_away">{t('orderTypePickup')}</option>
                                </select>
                            </div>
                        </div>

                        <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">{t('orderSummary')}</h2>
                        <div className="divide-y divide-gray-100 dark:divide-gray-800">
                            {currentStoreItems.map((item: any, index: number) => (
                                <div key={index} className="py-4 flex gap-4">
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <div className="flex items-center gap-4">
                                                <h3 className="font-bold text-gray-900 dark:text-white text-base">{item.name}</h3>
                                                <p className="text-sm flex text-gray-500 dark:text-gray-400 font-medium">
                                                    {item.variant}
                                                </p>
                                            </div>
                                            <span className="font-bold text-gray-900 dark:text-white">₹{item.price * item.quantity}</span>
                                        </div>
                                        
                                        {item.addons && item.addons.length > 0 && (
                                            <div className="text-xs flex items-center gap-4 text-gray-500 dark:text-gray-400 mt-1 space-y-0.5">
                                                <h3 className="font-bold text-gray-900 dark:text-white text-base">{t('addons')}</h3>
                                                {item.addons.map((group: any, idx: number) => (
                                                    <div key={idx}>
                                                        {group.addons.map((addon: any) => addon.name).join(', ')}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        
                                    </div>
                                    
                                    <div className="flex items-center gap-3 h-fit">
                                        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                                            <button 
                                                onClick={() => handleUpdateQuantity(item, item.quantity - 1)}
                                                className="p-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-l-lg text-brand-600 dark:text-brand-400 transition-colors"
                                                disabled={cartMutation.isPending}
                                            >
                                                <Minus size={14} strokeWidth={3} />
                                            </button>
                                            <span className="w-6 text-center text-sm font-bold text-gray-900 dark:text-white">{item.quantity}</span>
                                            <button 
                                                onClick={() => handleUpdateQuantity(item, item.quantity + 1)}
                                                className="p-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-r-lg text-brand-600 dark:text-brand-400 transition-colors"
                                                disabled={cartMutation.isPending}
                                            >
                                                <Plus size={14} strokeWidth={3} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {activeStoreId && (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                                <h2 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                    <TicketPercent size={20} />
                                    {t('couponsForYou')}
                                </h2>
                                {locationStatus === 'detected' ? (
                                    <span className="text-xs font-medium text-green-600 dark:text-green-400 flex items-center gap-1">
                                        <Check size={14} /> {t('deliveringTo', { regions: nearbyRegions.map(r => r.name).join(', ') })}
                                    </span>
                                ) : (
                                    <button
                                        onClick={handleDetectLocation}
                                        disabled={locationStatus === 'detecting'}
                                        className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline disabled:opacity-50 flex items-center gap-1"
                                    >
                                        <MapPin size={14} />
                                        {locationStatus === 'detecting' ? t('detectingLocation') : t('detectLocationCta')}
                                    </button>
                                )}
                            </div>
                            {locationStatus === 'unsupported' && (
                                <p className="text-xs text-red-500 mb-3">{t('locationUnsupported')}</p>
                            )}
                            {locationStatus === 'denied' && (
                                <p className="text-xs text-red-500 mb-3">{t('locationDenied')}</p>
                            )}
                            {locationStatus === 'no-match' && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{t('noRegionalOffers')}</p>
                            )}
                            {availableCoupons.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">{t('noCouponsAvailable')}</p>
                            ) : (
                            <div className="grid gap-3 sm:grid-cols-2">
                                {availableCoupons.map((coupon: any) => {
                                    const isSelected = selectedCoupon?._id === coupon._id
                                    const eligible = isCouponEligible(coupon)
                                    return (
                                        <div
                                            key={coupon._id}
                                            className={`rounded-xl border-2 p-4 transition-all ${isSelected ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'} ${!eligible ? 'opacity-50' : ''}`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="font-extrabold text-brand-700 dark:text-brand-300 tracking-wide">{coupon.code}</p>
                                                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                                                        {coupon.discount_type === 'PERCENTAGE' && t('couponPercentageOff', { value: coupon.discount_value })}
                                                        {coupon.discount_type === 'FLAT_AMOUNT' && t('couponFlatAmountOff', { value: coupon.discount_value })}
                                                        {coupon.discount_type === 'FREE_DELIVERY' && t('couponFreeDelivery')}
                                                        {coupon.max_discount_amount ? t('couponUpTo', { amount: coupon.max_discount_amount }) : ''}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                        {eligible ? t('couponMinOrder', { value: coupon.min_order_value }) : t('couponAddMore', { value: coupon.min_order_value - subtotal })}
                                                    </p>
                                                </div>
                                                {isSelected ? (
                                                    <button
                                                        onClick={() => setSelectedCoupon(null)}
                                                        className="p-1.5 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-300 hover:bg-brand-200 dark:hover:bg-brand-900/60 transition-colors"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => eligible && setSelectedCoupon(coupon)}
                                                        disabled={!eligible}
                                                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-slate-700 disabled:cursor-not-allowed transition-colors"
                                                    >
                                                        {t('apply')}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                            )}
                        </div>
                    )}

                    {activeStoreId && (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                            <label className={`flex items-center justify-between gap-3 ${walletBalance <= 0 ? 'opacity-50' : 'cursor-pointer'}`}>
                                <span className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-white">
                                    <WalletIcon size={20} />
                                    {t('useWalletBalance')}
                                </span>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        {t('walletAvailable', { amount: walletBalance })}
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={useWalletBalance}
                                        disabled={walletBalance <= 0}
                                        onChange={(e) => setUseWalletBalance(e.target.checked)}
                                        className="w-5 h-5 text-brand-600 rounded focus:ring-brand-500 disabled:cursor-not-allowed"
                                    />
                                </div>
                            </label>
                        </div>
                    )}

                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                        <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">{t('billDetails')}</h2>
                        <div className="space-y-3 text-sm font-medium">
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>{t('itemTotal')}</span>
                                <span>₹{subtotal}</span>
                            </div>
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>{t('deliveryFee')}</span>
                                <span>₹{deliveryFee}</span>
                            </div>
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>{t('platformFee')}</span>
                                <span>₹{platformFee}</span>
                            </div>
                            {couponDiscount > 0 && (
                                <div className="flex justify-between text-green-600 dark:text-green-400">
                                    <span className="flex items-center gap-1">
                                        {t('couponLabel', { code: selectedCoupon?.code })}
                                        <button onClick={() => setSelectedCoupon(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                                            <X size={14} />
                                        </button>
                                    </span>
                                    <span>-₹{couponDiscount}</span>
                                </div>
                            )}
                            {walletAmountUsed > 0 && (
                                <div className="flex justify-between text-green-600 dark:text-green-400">
                                    <span className="flex items-center gap-1">
                                        {t('walletBalanceLabel')}
                                        <button onClick={() => setUseWalletBalance(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                                            <X size={14} />
                                        </button>
                                    </span>
                                    <span>-₹{walletAmountUsed}</span>
                                </div>
                            )}
                            <div className="border-t border-gray-100 dark:border-gray-800 pt-3 mt-3 flex justify-between font-black text-lg text-gray-900 dark:text-white">
                                <span>{t('toPay')}</span>
                                <span>₹{total}</span>
                            </div>
                        </div>
                    </div>
                    </div>
                ) : (
                    <div className="grid gap-6 max-w-3xl mx-auto">
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                            {orderType === 'delivery' ? (
                            <>
                            <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">{t('deliveryAddress')}</h2>
                            <div className="space-y-4 mb-6">
                                {addresses?.map((addr: any) => {
                                    const addressId = addr._id || addr.id;
                                    return (
                                        <div 
                                            key={addressId} 
                                            onClick={() => setSelectedAddressId(addressId)}
                                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAddressId === addressId ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700'}`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <MapPin className={`mt-1 ${selectedAddressId === addressId ? 'text-brand-500' : 'text-gray-400'}`} size={20} />
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">{addr.full_address}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                                        {addr.city}, {addr.state} - {addr.pincode}
                                                    </p>
                                                    {addr.landmark && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('landmarkPrefix', { landmark: addr.landmark })}</p>}
                                                </div>
                                                {selectedAddressId === addressId && <Check className="ml-auto text-brand-500" size={20} />}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {!showNewAddressForm ? (
                                <button 
                                    onClick={() => setShowNewAddressForm(true)}
                                    className="w-full py-3 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 dark:text-gray-400 font-medium hover:border-brand-500 hover:text-brand-500 transition-colors flex items-center justify-center gap-2"
                                >
                                    <PlusIcon size={20} />
                                    {t('addNewAddress')}
                                </button>
                            ) : (
                                <div className="space-y-4 bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('fullAddressLabel')}</label>
                                        <textarea
                                            value={newAddress.full_address}
                                            onChange={(e) => setNewAddress({...newAddress, full_address: e.target.value})}
                                            className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                            rows={3}
                                            placeholder={t('fullAddressPlaceholder')}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('landmarkLabel')}</label>
                                            <input
                                                type="text"
                                                value={newAddress.landmark}
                                                onChange={(e) => setNewAddress({...newAddress, landmark: e.target.value})}
                                                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                                placeholder={t('landmarkPlaceholder')}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('pincodeLabel')}</label>
                                            <input
                                                type="text"
                                                value={newAddress.pincode}
                                                onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                                                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                                placeholder={t('pincodePlaceholder')}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('cityLabel')}</label>
                                            <input
                                                type="text"
                                                value={newAddress.city}
                                                onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                                                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                                placeholder={t('cityPlaceholder')}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('stateLabel')}</label>
                                            <input
                                                type="text"
                                                value={newAddress.state}
                                                onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                                                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                                placeholder={t('statePlaceholder')}
                                            />
                                        </div>
                                    </div>
                                    <LocationPicker
                                        value={newAddress.location ? { lat: newAddress.location.lat, lng: newAddress.location.long } : null}
                                        onChange={(p) => setNewAddress({...newAddress, location: { lat: p.lat, long: p.lng }})}
                                    />
                                    <div className="flex gap-4 pt-2">
                                        <button
                                            onClick={() => setShowNewAddressForm(false)}
                                            className="flex-1 px-4 py-2 rounded-lg font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                                        >
                                            {t('cancel')}
                                        </button>
                                        <button
                                            onClick={() => createAddressMutation.mutate(newAddress)}
                                            disabled={createAddressMutation.isPending || !newAddress.location}
                                            className="flex-1 px-4 py-2 bg-brand-600 text-white rounded-lg font-bold hover:bg-brand-700 disabled:opacity-50 transition-colors"
                                        >
                                            {createAddressMutation.isPending ? t('saving') : t('saveAddress')}
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="mt-6 space-y-4">
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white">{t('contactTitle')}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{t('contactHint')}</p>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('contactNameLabel')}</label>
                                        <input
                                            type="text"
                                            value={contactName}
                                            onChange={(e) => setContactName(e.target.value)}
                                            className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                            placeholder={t('contactNamePlaceholder')}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('contactPhoneLabel')}</label>
                                        <input
                                            type="tel"
                                            value={contactPhone}
                                            onChange={(e) => setContactPhone(e.target.value)}
                                            className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                        />
                                    </div>
                                </div>
                            </div>
                            </>
                            ) : (
                                <>
                                <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                                    <Clock size={20} />
                                    {t('pickupTime')}
                                </h2>
                                <div className="space-y-4">
                                    <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${pickupTimeOption === 'asap' ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                                        <input 
                                            type="radio" 
                                            name="pickupTime" 
                                            value="asap" 
                                            checked={pickupTimeOption === 'asap'} 
                                            onChange={(e) => setPickupTimeOption(e.target.value)}
                                            className="w-5 h-5 text-brand-600 focus:ring-brand-500"
                                        />
                                        <div>
                                            <span className="font-bold text-gray-900 dark:text-white block">{t('asap')}</span>
                                            <span className="text-sm text-gray-500 dark:text-gray-400">{t('estimatedTime', { time: minPickupTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) })}</span>
                                        </div>
                                    </label>

                                    <label className={`flex flex-col gap-3 p-4 rounded-xl border cursor-pointer transition-all ${pickupTimeOption === 'custom' ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                name="pickupTime"
                                                value="custom"
                                                checked={pickupTimeOption === 'custom'}
                                                onChange={(e) => setPickupTimeOption(e.target.value)}
                                                className="w-5 h-5 text-brand-600 focus:ring-brand-500"
                                            />
                                            <span className="font-bold text-gray-900 dark:text-white">{t('customTime')}</span>
                                        </div>
                                        {pickupTimeOption === 'custom' && (
                                            <DatePicker
                                                selected={customPickupTime}
                                                onChange={(date: Date | null) => setCustomPickupTime(date)}
                                                showTimeSelect
                                                showTimeSelectOnly
                                                timeIntervals={15}
                                                timeCaption={t('timeCaption')}
                                                dateFormat="h:mm aa"
                                                minTime={minPickupTime} 
                                                maxTime={(() => { const d = new Date(); d.setHours(23, 59, 0, 0); return d; })()}
                                                className="w-full p-2 mt-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
                                            />
                                        )}
                                    </label>
                                </div>
                                </>
                            )}
                        </div>

                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                            <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">{t('paymentMethod')}</h2>
                            <div className="space-y-3">
                                <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'online' ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800/50'}`}>
                                    <input 
                                        type="radio" 
                                        name="payment" 
                                        value="online" 
                                        checked={paymentMethod === 'online'} 
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-5 h-5 text-brand-600 focus:ring-brand-500"
                                    />
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {t('payOnline')}{paymentGateway ? ` (${gatewayLabel(paymentGateway)})` : ''}
                                    </span>
                                </label>
                                <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'cash' ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800/50'}`}>
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="cash"
                                        checked={paymentMethod === 'cash'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-5 h-5 text-brand-600 focus:ring-brand-500"
                                    />
                                    <span className="font-medium text-gray-900 dark:text-white">{t('cashOnDelivery')}</span>
                                </label>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="ml-auto border-t border-gray-200 dark:border-gray-800 p-4 md:p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50">
                <div className="max-w-3xl mx-auto flex items-center justify-between gap-6">
                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider mb-0.5">{t('total')}</p>
                        <p className="text-2xl font-black text-gray-900 dark:text-white">₹{total}</p>
                    </div>
                    {step === 1 ? (
                        <button
                            className="flex-1 bg-brand-600 hover:bg-brand-700 text-white py-2 px-8 rounded-lg font-bold text-lg shadow-xl shadow-brand-600/20 transition-all transform active:scale-95"
                            onClick={() => setStep(2)}
                        >
                            {t('proceed')}
                        </button>
                    ) : (
                        <button
                            className="flex-1 bg-brand-600 hover:bg-brand-700 text-white py-2 px-8 rounded-lg font-bold text-lg shadow-xl shadow-brand-600/20 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={handlePlaceOrder}
                            disabled={orderMutation.isPending || (orderType === 'delivery' && !selectedAddressId)}
                        >
                            {orderMutation.isPending ? t('placingOrder') : paymentMethod === 'online' ? t('proceedToPayment') : t('placeOrder')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}