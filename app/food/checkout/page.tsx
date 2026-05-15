'use client'

import { useCartStore } from "@/store/cart"
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query"
import api from "@/components/request"
import { Minus, Plus, ArrowLeft, MapPin, Check, Plus as PlusIcon, Clock } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useState, useMemo } from "react"
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { openRazorpayWindow } from "@/lib/paymentHandlers";

export default function CheckoutPage() {
    const { cart, setCart } = useCartStore()
    const router = useRouter()
    const queryClient = useQueryClient()
    const [step, setStep] = useState(1)
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
    const [paymentMethod, setPaymentMethod] = useState('cod')
    const [orderType, setOrderType] = useState('delivery')
    const [pickupTimeOption, setPickupTimeOption] = useState('asap')
    const [customPickupTime, setCustomPickupTime] = useState<Date | null>(null)
    const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null)
    const [showNewAddressForm, setShowNewAddressForm] = useState(false)
    const [newAddress, setNewAddress] = useState({
        full_address: 'H.No 1-98/3/F, Vittal Rao Nagar, Madhapur',
        landmark: 'Near Image Hospitals',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500081',
        location: [17.4447, 78.3865],
        is_default: true
    })
    
    // Group items by store
    const storeItems = cart?.items?.reduce((acc: any, item: any) => {
        const storeId = typeof item.store === 'object' ? (item.store._id || item.store.id) : item.store
        const storeName = typeof item.store === 'object' ? item.store.name : 'Store'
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
    const total = subtotal + deliveryFee + platformFee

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
                location: [0, 0],
                is_default: false
            })
            toast.success("Address added successfully")
        },
        onError: (error) => {
            console.error('Failed to add address:', error)
            toast.error("Failed to add address")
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
            toast.error("Failed to update cart");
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
            // If online payment, open payment gateway
            if (paymentMethod === 'online' && data.data.razorpay_order_id) {
                openRazorpayWindow({
                    orderData: data.data,
                    currentStoreItems,
                    onSuccess: () => {
                        setCart(null);
                        queryClient.invalidateQueries({queryKey: ['get-cart', 'food']});
                        // router.push('/orders')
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
            router.push('/food/orders')
        },
        onError: (error) => {
            console.error('Failed to place order:', error);
            toast.error("Failed to place order");
        }
    });

    const handlePlaceOrder = () => {
        if (orderType === 'delivery' && !selectedAddressId) {
            toast.error("Please select an address")
            return
        }

        if (orderType === 'take_away' && pickupTimeOption === 'custom') {
            if (!customPickupTime || customPickupTime < minPickupTime) {
                toast.error("Please select a valid pickup time")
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
            coupons_discount: 0,
            total_price: total,
            final_price: total,
            address_id: orderType === 'delivery' ? selectedAddressId : null,
            pickup_time: finalPickupTime,
            instructions: '',
        }
        orderMutation.mutate(payload)
        router.push('/orders')
    }
    
    if (!cart || !cart.items || cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 w-full dark:bg-slate-950 flex flex-col items-center justify-center p-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Add items from restaurants to start your order</p>
                <button 
                    onClick={() => router.push('/')}
                    className="px-6 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 transition-colors"
                >
                    Browse Restaurants
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen w-full flex flex-col items-start justify-start bg-gray-50 dark:bg-slate-950 py-32 pt-15">
            <div className="w-full mx-auto p-4 md:p-6 lg:p-8">
                <div className="flex items-center gap-4 mb-6">
                    <button onClick={() => step === 2 ? setStep(1) : router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                        <ArrowLeft size={24} className="text-gray-700 dark:text-gray-200" />
                    </button>
                    <h1 className="text-2xl font-black text-gray-900 dark:text-white">{step === 1 ? 'Checkout' : 'Delivery Details'}</h1>
                </div>

                {step === 1 ? (
                    <div className="grid gap-6">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                        {stores.length > 1 && (
                            <div className="mb-6">
                                <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Select Restaurant</h2>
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
                            <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Order Type</h2>
                            <div className="flex gap-4">
                                <select 
                                    value={orderType} 
                                    onChange={(e) => setOrderType(e.target.value)}
                                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                >
                                    <option value="delivery">Delivery</option>
                                    <option value="take_away">Pickup</option>
                                </select>
                            </div>
                        </div>

                        <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Order Summary</h2>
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
                                                <h3 className="font-bold text-gray-900 dark:text-white text-base">Addons:</h3>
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

                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                        <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Bill Details</h2>
                        <div className="space-y-3 text-sm font-medium">
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>Item Total</span>
                                <span>₹{subtotal}</span>
                            </div>
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>Delivery Fee</span>
                                <span>₹{deliveryFee}</span>
                            </div>
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>Platform Fee</span>
                                <span>₹{platformFee}</span>
                            </div>
                            <div className="border-t border-gray-100 dark:border-gray-800 pt-3 mt-3 flex justify-between font-black text-lg text-gray-900 dark:text-white">
                                <span>To Pay</span>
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
                            <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Delivery Address</h2>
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
                                                    {addr.landmark && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Landmark: {addr.landmark}</p>}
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
                                    Add New Address
                                </button>
                            ) : (
                                <div className="space-y-4 bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Address</label>
                                        <textarea
                                            value={newAddress.full_address}
                                            onChange={(e) => setNewAddress({...newAddress, full_address: e.target.value})}
                                            className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                            rows={3}
                                            placeholder="Enter your complete address"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Landmark</label>
                                            <input
                                                type="text"
                                                value={newAddress.landmark}
                                                onChange={(e) => setNewAddress({...newAddress, landmark: e.target.value})}
                                                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                                placeholder="Nearby landmark"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pincode</label>
                                            <input
                                                type="text"
                                                value={newAddress.pincode}
                                                onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                                                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                                placeholder="123456"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">City</label>
                                            <input
                                                type="text"
                                                value={newAddress.city}
                                                onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                                                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                                placeholder="City"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">State</label>
                                            <input
                                                type="text"
                                                value={newAddress.state}
                                                onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                                                className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                                placeholder="State"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-4 pt-2">
                                        <button
                                            onClick={() => setShowNewAddressForm(false)}
                                            className="flex-1 px-4 py-2 rounded-lg font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={() => createAddressMutation.mutate(newAddress)}
                                            disabled={createAddressMutation.isPending}
                                            className="flex-1 px-4 py-2 bg-brand-600 text-white rounded-lg font-bold hover:bg-brand-700 disabled:opacity-50 transition-colors"
                                        >
                                            {createAddressMutation.isPending ? 'Saving...' : 'Save Address'}
                                        </button>
                                    </div>
                                </div>
                            )}
                            </>
                            ) : (
                                <>
                                <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white flex items-center gap-2">
                                    <Clock size={20} />
                                    Pickup Time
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
                                            <span className="font-bold text-gray-900 dark:text-white block">ASAP</span>
                                            <span className="text-sm text-gray-500 dark:text-gray-400">Estimated: {minPickupTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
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
                                            <span className="font-bold text-gray-900 dark:text-white">Custom Time</span>
                                        </div>
                                        {pickupTimeOption === 'custom' && (
                                            <DatePicker
                                                selected={customPickupTime}
                                                onChange={(date: Date | null) => setCustomPickupTime(date)}
                                                showTimeSelect
                                                showTimeSelectOnly
                                                timeIntervals={15}
                                                timeCaption="Time"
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
                            <h2 className="font-bold text-lg mb-4 text-gray-900 dark:text-white">Payment Method</h2>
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
                                    <span className="font-medium text-gray-900 dark:text-white">Pay Online</span>
                                </label>
                                <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800/50'}`}>
                                    <input 
                                        type="radio" 
                                        name="payment" 
                                        value="cod" 
                                        checked={paymentMethod === 'cod'} 
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="w-5 h-5 text-brand-600 focus:ring-brand-500"
                                    />
                                    <span className="font-medium text-gray-900 dark:text-white">Cash on Delivery</span>
                                </label>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="ml-auto border-t border-gray-200 dark:border-gray-800 p-4 md:p-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50">
                <div className="max-w-3xl mx-auto flex items-center justify-between gap-6">
                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold tracking-wider mb-0.5">Total</p>
                        <p className="text-2xl font-black text-gray-900 dark:text-white">₹{total}</p>
                    </div>
                    {step === 1 ? (
                        <button 
                            className="flex-1 bg-brand-600 hover:bg-brand-700 text-white py-2 px-8 rounded-lg font-bold text-lg shadow-xl shadow-brand-600/20 transition-all transform active:scale-95"
                            onClick={() => setStep(2)}
                        >
                            Proceed
                        </button>
                    ) : (
                        <button 
                            className="flex-1 bg-brand-600 hover:bg-brand-700 text-white py-2 px-8 rounded-lg font-bold text-lg shadow-xl shadow-brand-600/20 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={handlePlaceOrder}
                            disabled={orderMutation.isPending || (orderType === 'delivery' && !selectedAddressId)}
                        >
                            {orderMutation.isPending ? 'Placing Order...' : paymentMethod === 'online' ? 'Proceed to Payment' : 'Place Order'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}