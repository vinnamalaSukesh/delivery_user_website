'use client'

import api from '@/components/request'
import { useQuery } from '@tanstack/react-query'
import { ShoppingBag, MapPin, ChevronRight, AlertCircle, Receipt, Calendar, Users, Clock, Utensils } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useTranslations } from 'next-intl'

export default function OrdersPage() {
  const t = useTranslations('food.orders')
  const [activeTab, setActiveTab] = useState<'orders' | 'reservations'>('orders')

  const orderStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: t('orderStatus.pending'),
      delivered: t('orderStatus.delivered'),
      cancelled: t('orderStatus.cancelled'),
    }
    return labels[status] || status
  }

  const reservationStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      confirmed: t('reservationStatus.confirmed'),
      cancelled: t('reservationStatus.cancelled'),
    }
    return labels[status] || status
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => {
      const res = await api.get('/orders/customer')
      return res.data
    },
    staleTime: 1000 * 60 * 2, // 2 minutes (orders might update more frequently)
    gcTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  })

  const orders = (data?.sub_orders || []).map((subOrder: any) => {
    const parentOrder = (data?.orders || []).find((o: any) => o._id === subOrder.order?.id)
    return {
      ...subOrder,
      parentOrder,
      final_price: subOrder.total_price
    }
  }).sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  const reservations = data?.reservations || []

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
        <p className="mt-2 text-sm">{t('loadErrorSubtitle')}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-24 pb-10 px-4 transition-colors duration-300">
      <div className="container mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-brand-600" /> {t('myActivity')}
        </h1>

        <div className="flex border-b border-gray-200 dark:border-gray-800 mb-6">
            <button
                onClick={() => setActiveTab('orders')}
                className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
                    activeTab === 'orders'
                    ? 'text-brand-600 dark:text-brand-400 border-b-2 border-brand-600 dark:border-brand-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
            >
                {t('tabFoodOrders')}
            </button>
            <button
                onClick={() => setActiveTab('reservations')}
                className={`pb-3 px-4 text-sm font-medium transition-colors relative ${
                    activeTab === 'reservations'
                    ? 'text-brand-600 dark:text-brand-400 border-b-2 border-brand-600 dark:border-brand-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
            >
                {t('tabReservations')}
            </button>
        </div>

        <div className="space-y-4">
          {activeTab === 'orders' && (
            orders.length > 0 ? (
            orders.map((order: any) => (
              <div key={order._id || order.id} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-md transition-all">
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
                    <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-gray-800 flex-shrink-0 overflow-hidden">
                            {order.restaurant?.image || order.restaurant_image ? (
                                <img src={order.restaurant?.image || order.restaurant_image} alt={order.restaurant?.name || t('restaurantAlt')} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <ShoppingBag className="w-8 h-8 opacity-50" />
                                </div>
                            )}
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                {order.restaurant?.name || order.restaurant_name || t('restaurantNameFallback')}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                                <MapPin className="w-3 h-3" /> {order.restaurant?.address || order.restaurant_address || t('locationFallback')}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                                {new Date(order.created_at || order.date).toLocaleDateString()} • {new Date(order.created_at || order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize
                            ${order.status === 'delivered' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                              order.status === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 
                              'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                            {orderStatusLabel(order.status)}
                        </span>
                        <span className="font-bold text-lg text-gray-900 dark:text-white mt-2">
                            ₹{order.final_price || order.total_amount}
                        </span>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-100 dark:border-gray-800 pt-4 mt-4">
                      <div className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                          {order.items?.map((item: any, idx: number) => (
                              <span key={idx} className="mr-2">
                                  {item.quantity}x {item.name || item.item_name}{idx < order.items.length - 1 ? ',' : ''}
                              </span>
                          ))}
                      </div>
                      <div className="flex justify-end">
                        <Link href={`/food/orders/${order.parentOrder?._id || order.order?.id}`} className="text-brand-600 dark:text-brand-400 text-sm font-semibold flex items-center gap-1 hover:underline">
                            {t('viewDetails')} <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-800">
                <Receipt className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t('noOrdersTitle')}</h3>
                <p className="text-gray-500 text-sm mt-1 mb-6">{t('noOrdersSubtitle')}</p>
                <Link href="/" className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-full font-semibold transition-colors">
                    {t('startOrdering')}
                </Link>
            </div>
          ))}

          {activeTab === 'reservations' && (
            reservations.length > 0 ? (
                reservations.map((reservation: any) => (
                    <div key={reservation._id || reservation.id} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-md transition-all">
                        <div className="p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="w-16 h-16 rounded-lg bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center flex-shrink-0 text-orange-600 dark:text-orange-400">
                                        <Utensils className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                            {reservation.restaurant?.name || t('reservationFallbackName')}
                                        </h3>
                                        <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600 dark:text-gray-300">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4 text-gray-400" />
                                                {new Date(reservation.reservation_time).toLocaleDateString()}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-4 h-4 text-gray-400" />
                                                {new Date(reservation.reservation_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Users className="w-4 h-4 text-gray-400" />
                                                {t('guestsCount', { count: reservation.number_of_people })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end justify-between">
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize
                                        ${reservation.status === 'confirmed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                                          reservation.status === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 
                                          'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                                        {reservationStatusLabel(reservation.status)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))
            ) : (
                <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-800">
                    <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t('noReservationsTitle')}</h3>
                    <p className="text-gray-500 text-sm mt-1 mb-6">{t('noReservationsSubtitle')}</p>
                    <Link href="/food?type=reservation" className="px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-full font-semibold transition-colors">
                        {t('findATable')}
                    </Link>
                </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}