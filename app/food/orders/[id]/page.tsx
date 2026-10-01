'use client'

import api from "@/components/request"
import { useQuery } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, MapPin, Receipt, Clock, CheckCircle2, XCircle, AlertCircle, ShoppingBag, CreditCard, Phone } from "lucide-react"
import ReviewForm, { SubmittedReview } from "@/components/reviews/reviewForm"
import LiveTrackingPanel from "@/components/tracking/LiveTrackingPanel"
import { useTranslations } from "next-intl"

const ACTIVE_DELIVERY_STATUSES = ['driver_assigned', 'out_for_delivery']

function Page() {
  const t = useTranslations('food.orderDetail')
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const orderStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: t('orderStatus.pending'),
      delivered: t('orderStatus.delivered'),
      cancelled: t('orderStatus.cancelled'),
    }
    return labels[status] || status
  }

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order-details', id], 
    queryFn: async () => {
      const res = await api.get(`/orders/customer/${id}`)
      return res.data
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  })

  const subOrderIds: string[] = (order?.sub_orders || []).map((subOrder: any) => subOrder._id)

  const { data: reviewsBySubOrder } = useQuery({
    queryKey: ['order-reviews', subOrderIds],
    queryFn: async () => {
      const results = await Promise.all(
        subOrderIds.map((subOrderId) => api.get(`/reviews/order/${subOrderId}`).then((res) => res.data))
      )
      return subOrderIds.reduce((map: Record<string, any>, subOrderId, idx) => {
        map[subOrderId] = results[idx]
        return map
      }, {})
    },
    enabled: subOrderIds.length > 0 && order?.order?.status === 'delivered',
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 text-gray-500">
        <AlertCircle className="w-16 h-16 mb-4 text-brand-500/50" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('loadErrorTitle')}</h2>
        <button onClick={() => router.back()} className="mt-4 text-brand-600 hover:underline">{t('goBack')}</button>
      </div>
    )
  }

  if (!order || !order.order) return null;

  const orderDetails = order.order;
  const subOrders = order.sub_orders || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-24 pb-10 px-4 transition-colors duration-300">
      <div className="container mx-auto max-w-5xl">
        <button 
            onClick={() => router.back()} 
            className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white mb-6 transition-colors"
        >
            <ArrowLeft className="w-5 h-5" /> {t('backToOrders')}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Order Items & Status */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                                {t('orderId', { id: orderDetails._id?.slice(-6) })}
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                {t('placedOn', { date: new Date(orderDetails.created_at).toLocaleString() })}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize flex items-center gap-2
                                ${orderDetails.status === 'delivered' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                  orderDetails.status === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                  'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                                {orderDetails.status === 'delivered' && <CheckCircle2 className="w-4 h-4" />}
                                {orderDetails.status === 'cancelled' && <XCircle className="w-4 h-4" />}
                                {orderDetails.status === 'pending' && <Clock className="w-4 h-4" />}
                                {orderStatusLabel(orderDetails.status)}
                            </span>
                        </div>
                    </div>

                    <div className="p-6">
                        {subOrders.map((subOrder: any, index: number) => (
                            <div key={subOrder._id || index} className="mb-8 last:mb-0">
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex-shrink-0 overflow-hidden flex items-center justify-center text-gray-400">
                                        {subOrder.restaurant?.image ? (
                                            <img src={subOrder.restaurant.image} alt={subOrder.restaurant.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <ShoppingBag className="w-6 h-6 opacity-50" />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                            {subOrder.restaurant?.name || t('restaurantFallback')}
                                        </h3>
                                        {subOrder.restaurant?.address && (
                                            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                                                <MapPin className="w-3 h-3" /> {subOrder.restaurant.address}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {ACTIVE_DELIVERY_STATUSES.includes(subOrder.status) && (
                                    <LiveTrackingPanel restaurantOrderId={subOrder._id} />
                                )}

                                <div className="divide-y divide-gray-100 dark:divide-gray-800 border-t border-gray-100 dark:border-gray-800">
                                    {subOrder.items?.map((itemObj: any, idx: number) => (
                                        <div key={idx} className="py-4 flex justify-between items-start">
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                                    <span className="text-xs font-bold bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300">
                                                        {itemObj.quantity}x
                                                    </span>
                                                    {itemObj.name}
                                                </p>
                                                {itemObj.variant && (
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-8">{itemObj.variant}</p>
                                                )}
                                            </div>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                ₹{itemObj.price * itemObj.quantity}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {orderDetails.status === 'delivered' && (
                                    reviewsBySubOrder?.[subOrder._id] ? (
                                        <SubmittedReview review={reviewsBySubOrder[subOrder._id]} />
                                    ) : (
                                        <ReviewForm
                                            subOrderId={subOrder._id}
                                            restaurantId={subOrder.restaurant?.id}
                                            isDelivery={orderDetails.order_type === 'delivery'}
                                            items={(subOrder.items || []).map((itemObj: any) => ({
                                                itemId: itemObj.item?.id,
                                                name: itemObj.name,
                                            }))}
                                        />
                                    )
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Column: Bill & Delivery Details */}
            <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Receipt className="w-4 h-4" /> {t('billDetails')}
                    </h3>
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                            <span>{t('itemTotal')}</span>
                            <span>₹{orderDetails.items_price}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                            <span>{t('deliveryFee')}</span>
                            <span>₹{orderDetails.delivery_fee}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                            <span>{t('platformFee')}</span>
                            <span>₹{orderDetails.platform_fee}</span>
                        </div>
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                            <span>{t('taxes')}</span>
                            <span>₹{orderDetails.tax_fee}</span>
                        </div>
                        {orderDetails.coupons_discount > 0 && (
                             <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
                                <span>{t('discount')}</span>
                                <span>-₹{orderDetails.coupons_discount}</span>
                             </div>
                        )}
                        <div className="flex justify-between font-bold text-lg text-gray-900 dark:text-white pt-4 border-t border-gray-100 dark:border-gray-800 mt-2">
                            <span>{t('totalAmount')}</span>
                            <span>₹{orderDetails.final_price}</span>
                        </div>
                    </div>
                    <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                                <CreditCard className="w-4 h-4" /> {t('payment')}
                            </span>
                            <span className="font-medium text-gray-900 dark:text-white capitalize">
                                {orderDetails.payment_method} ({orderDetails.payment_status})
                            </span>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">{t('deliveryDetails')}</h3>
                    {subOrders.length > 0 && subOrders[0].delivery_address ? (
                        <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div>
                                <p className="font-medium text-gray-900 dark:text-white">{t('deliveryAddress')}</p>
                                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                                    {subOrders[0].delivery_address.full_address}
                                </p>
                                {subOrders[0].delivery_address.landmark && (
                                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
                                        {t('landmarkPrefix', { landmark: subOrders[0].delivery_address.landmark })}
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-sm">{t('noDeliveryAddress')}</p>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  )
}

export default Page