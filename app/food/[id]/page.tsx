'use client'

import api from "@/components/request";
import { useQuery, useMutation } from "@tanstack/react-query"
import { useParams } from "next/navigation";
import {  MapPin, Clock, Star, Utensils, Navigation,  Share2, Info, Phone, ChefHat, Image as ImageIcon,  AlertCircle, Calendar, Users } from "lucide-react";
import { useState } from "react";
import { RestaurantDetail } from "@/types/restaurant";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import Image from "next/image";
import { useTranslations } from "next-intl";

const MenuLoadingIndicator = () => {
  const t = useTranslations('food.detail');
  return <div className="h-64 flex items-center justify-center text-brand-600">{t('loadingMenu')}</div>;
};

const MenuSection = dynamic(() => import("./menu"), {
  loading: () => <MenuLoadingIndicator />
})

const formatTime = (timeString: string) => {
  if (!timeString) return "";
  const [hours, minutes] = timeString.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const formattedHour = h % 12 || 12;
  return `${formattedHour}:${minutes} ${ampm}`;
};

export default function RestaurantDetailPage() {
  const t = useTranslations('food.detail');
  const params = useParams();
  const id = params.id;
  const [activeTab, setActiveTab] = useState<'menu' | 'photos' | 'reviews' | 'info' | 'table booking'>('menu');

  // Fetch Data
  const { data: restaurant, isLoading, isError } = useQuery<RestaurantDetail>({
    queryKey: ['restaurant', id],
    queryFn: async () => {
      const res = await api.get(`/food/restaurant/${id}`)
      return res.data;
    },
    retry: 1,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (isError || !restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 text-gray-500">
        <AlertCircle className="w-16 h-16 mb-4 text-brand-500/50" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('notFound.title')}</h2>
        <p className="mt-2 text-sm">{t('notFound.description')}</p>
      </div>
    );
  }

  const isOpen = restaurant.is_open;
  const googleMapsUrl = restaurant.google_maps_link || `https://www.google.com/maps/search/?api=1&query=${restaurant.location_coordinates?.long},${restaurant.location_coordinates?.lat}`;

  return (
    <div className="min-h-screen flex mt-20 flex-col items-center justify-start w-full max-w-full overflow-x-hidden bg-white dark:bg-slate-950 transition-colors duration-300">
      
      <div className="relative h-[30vh] md:h-[40vh] w-full bg-gray-200 dark:bg-gray-800">
        {restaurant.cover_image ? (
          <Image 
            src={restaurant.cover_image} 
            alt={restaurant.name} 
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-brand-50 dark:bg-slate-900">
            <ImageIcon className="w-16 h-16 opacity-50" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 container mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 w-full">
              <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight break-words">
                {restaurant.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-gray-200 text-sm md:text-base">
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/10 backdrop-blur-sm border border-white/10">
                  {restaurant.cuisine_types?.slice(0, 3).join(", ")}
                </span>
                <span className="text-gray-400">•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-brand-400" /> 
                  {restaurant.city}
                </span>
                <span className="text-gray-400">•</span>
                <div className="flex items-center gap-1 font-semibold text-white">
                   <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                   {restaurant.rating || t('new')}
                </div>
              </div>
            </div>

            <div className="flex gap-3 shrink-0">
               <a 
                 href={googleMapsUrl} 
                 target="_blank" 
                 rel="noreferrer"
                 className="flex items-center gap-2 px-4 py-2 bg-white text-slate-900 hover:bg-brand-50 rounded-full text-sm font-semibold transition-colors"
               >
                 <Navigation className="w-4 h-4" /> <span className="hidden sm:inline">{t('directions')}</span>
               </a>
               <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full text-sm font-semibold border border-white/20 transition-colors">
                 <Share2 className="w-4 h-4" /> <span className="hidden sm:inline">{t('share')}</span>
               </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-8 flex flex-col items-start justify-start w-full min-w-0">
            
            {/* FIX 3: Added max-w-full to the scroll container */}
            <div className="flex items-center gap-6 overflow-x-auto pb-2 mb-6 border-b border-gray-100 dark:border-gray-800 scrollbar-hide w-full max-w-[100vw] md:max-w-full">
              <div className="flex flex-col shrink-0">
                <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('status')}</span>
                <span className={`font-semibold ${isOpen ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {isOpen ? t('openNow') : t('closed')}
                </span>
              </div>
              <div className="h-8 w-px bg-gray-200 dark:bg-gray-800 shrink-0" />
              <div className="flex flex-col shrink-0">
                 <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('prepTime')}</span>
                 <span className="font-medium text-gray-900 dark:text-gray-100">{t('prepTimeValue', { minutes: restaurant.average_prep_time })}</span>
              </div>
              <div className="h-8 w-px bg-gray-200 dark:bg-gray-800 shrink-0" />
              <div className="flex flex-col shrink-0">
                 <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('costForTwo')}</span>
                 <span className="font-medium text-gray-900 dark:text-gray-100">₹{restaurant.pricing_for_two}</span>
              </div>
              {restaurant.is_pure_veg && (
                <>
                  <div className="h-8 w-px bg-gray-200 dark:bg-gray-800 shrink-0" />
                  <div className="flex flex-col shrink-0">
                    <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('diet')}</span>
                    <span className="font-medium text-green-600 dark:text-green-400 flex items-center gap-1">
                       {t('pureVeg')}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-4 mb-6 w-full">
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('takeAway')}</span>
                <span className={`font-semibold ${restaurant.allow_take_away ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {restaurant.allow_take_away ? t('available') : t('notAvailable')}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('tableBooking')}</span>
                <span className={`font-semibold ${restaurant.allow_table_booking ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {restaurant.allow_table_booking ? t('available') : t('notAvailable')}
                </span>
              </div>
            </div>

            <div className="sticky top-0 z-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur-lg pt-2 pb-4 border-b border-gray-100 dark:border-gray-800 mb-6 w-full">
              <nav className="flex space-x-6 overflow-x-auto scrollbar-hide">
                {[
                  { id: 'menu', label: t('tabs.orderOnline'), icon: Utensils },
                  { id: 'table booking', label: t('tabs.bookATable'), icon: Calendar },
                  { id: 'info', label: t('tabs.overview'), icon: Info },
                  { id: 'photos', label: t('tabs.photos'), icon: ImageIcon },
                  { id: 'reviews', label: t('tabs.reviews'), icon: Star },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`
                      pb-2 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all shrink-0
                      ${activeTab === tab.id 
                        ? 'border-brand-600 text-brand-600 dark:text-brand-400 dark:border-brand-400' 
                        : 'border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'}
                    `}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          <div className="block lg:col-span-4">
            <div className="space-y-2">
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 p-3 px-5">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{t('location')}</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-2 leading-relaxed">
                  {restaurant.full_address}
                  {restaurant.landmark && <span className="block mt-1 text-gray-500">{t('near', { landmark: restaurant.landmark })}</span>}
                </p>
                <div className="text-sm text-gray-500 mb-6">
                    {restaurant.city}, {restaurant.state} - {restaurant.pincode}
                </div>
                
                <div className="flex flex-col gap-3">
                  <a 
                    href={`tel:${restaurant.contact_no}`}
                    className="w-full py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Phone className="w-4 h-4" /> {t('callRestaurant')}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto pb-10 w-full min-w-0">
        <div className="w-full"> 
            {activeTab === 'menu' && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 w-full">
                <MenuSection restaurant_id={restaurant.restaurant_id} />
              </div>
            )}

            {activeTab === 'table booking' && (
              <TableBookingSection restaurantId={restaurant.restaurant_id} tables={restaurant.tables_for_booking} />
            )}

            {activeTab === 'info' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{t('about', { name: restaurant.name })}</h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {restaurant.description || t('defaultDescription')}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                     <div className="bg-gray-50 dark:bg-slate-900 p-5 rounded-xl">
                        <h4 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-4">
                          <Clock className="w-5 h-5 text-brand-600" /> {t('operatingHours')}
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                              <span className="text-gray-500">{t('opening')}</span>
                              <span className="text-gray-900 dark:text-gray-200">{formatTime(restaurant.opening_time)}</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-gray-500">{t('closing')}</span>
                              <span className="text-gray-900 dark:text-gray-200">{formatTime(restaurant.closing_time)}</span>
                          </div>
                          <div className="mt-4 pt-2 border-t border-gray-200 dark:border-gray-700">
                              <p className="text-gray-500 mb-1">{t('openDays')}</p>
                              <div className="flex flex-wrap gap-1">
                                {restaurant.operating_days?.map(day => (
                                  <span key={day} className="px-2 py-1 bg-white dark:bg-slate-800 text-xs rounded border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 capitalize">
                                    {day}
                                  </span>
                                ))}
                              </div>
                          </div>
                        </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-slate-900 p-5 rounded-xl">
                        <h4 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white mb-4">
                          <ChefHat className="w-5 h-5 text-brand-600" /> {t('features')}
                        </h4>
                        <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                          <li className="flex items-center gap-2">
                              {restaurant.is_pure_veg ? <div className="w-2 h-2 rounded-full bg-green-500" /> : <div className="w-2 h-2 rounded-full bg-red-500" />}
                              {restaurant.is_pure_veg ? t('pureVegetarian') : t('vegNonVegOptions')}
                          </li>
                          <li className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${restaurant.allow_table_booking ? 'bg-brand-500' : 'bg-gray-300'}`} />
                              {restaurant.allow_table_booking ? t('tableBookingAvailable') : t('noTableBooking')}
                          </li>
                          <li className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${restaurant.allow_take_away ? 'bg-brand-500' : 'bg-gray-300'}`} />
                              {restaurant.allow_take_away ? t('takeawayAvailable') : t('dineInOnly')}
                          </li>
                        </ul>
                    </div>
                  </div>
                </div>
            )}

            {activeTab === 'photos' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <PhotoGrid title={t('photoGrid.foodAndAmbiance')} images={[...(restaurant.food_images || []), ...(restaurant.interior_images || [])]} />
                  <PhotoGrid title={t('photoGrid.menuCards')} images={restaurant.menu_images} />
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 flex flex-col items-center justify-center py-12 text-gray-500">
                <Star className="w-12 h-12 text-gray-200 dark:text-gray-700 mb-2" />
                <p>{t('reviewsComingSoon')}</p>
              </div>
            )}
        </div>
      </div>
    </div>
  )
}

const TableBookingSection = ({ restaurantId, tables }: { restaurantId: string, tables?: any[] }) => {
  const t = useTranslations('food.detail');
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState(2);
  const [requests, setRequests] = useState("");

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/food/table-booking/create', data);
      return res.data;
    },
    onSuccess: () => {
      toast.success(t('booking.successToast'));
      setDate("");
      setTime("");
      setGuests(2);
      setRequests("");
    },
    onError: (error: any) => {
      console.error("Booking error:", error);
      alert(error?.response?.data?.message || t('booking.failToast'));
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) {
      alert(t('booking.selectDateTimeAlert'));
      return;
    }

    const dateTimeString = `${date}T${time}:00`;
    const reservationTime = new Date(dateTimeString).toISOString();

    const payload = {
      restaurant: restaurantId,
      reservation_time: reservationTime,
      number_of_people: guests,
      special_requests: requests || null,
      booking_charges: 0.0
    };

    mutate(payload);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {tables && tables.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{t('booking.seatingOptions')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tables.map((table, index) => (
              <div key={index} className="group bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-md transition-all">
                <div className="aspect-video w-full bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
                  {table.image ? (
                    <img
                      src={table.image}
                      alt={t('booking.tableLabel', { number: table.table_no })}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Utensils className="w-8 h-8 opacity-50" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1">
                    <Users className="w-3 h-3" /> {table.capacity}
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-bold text-gray-900 dark:text-white">{t('booking.tableLabel', { number: table.table_no })}</h4>
                  {table.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{table.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-brand-600" />
        {t('booking.heading')}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('booking.date')}</label>
            <input type="date" required min={new Date().toISOString().split('T')[0]} value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('booking.time')}</label>
            <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('booking.numberOfGuests')}</label>
          <div className="flex items-center gap-4">
            <input type="range" min="1" max="20" value={guests} onChange={(e) => setGuests(parseInt(e.target.value))} className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-brand-600" />
            <span className="w-12 text-center font-semibold text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-lg py-1">{guests}</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('booking.specialRequests')}</label>
          <textarea rows={3} value={requests} onChange={(e) => setRequests(e.target.value)} placeholder={t('booking.specialRequestsPlaceholder')} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all resize-none" />
        </div>

        <div className="pt-2">
          <button type="submit" disabled={isPending} className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg shadow-brand-500/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
            {isPending ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {t('booking.processing')}
              </>
            ) : t('booking.confirmBooking')}
          </button>
          <p className="text-center text-xs text-gray-500 mt-3">{t('booking.noBookingCharges')}</p>
        </div>
      </form>
    </div>
    </div>
  );
};

const PhotoGrid = ({ title, images }: { title: string, images: string[] }) => {
  if (!images || images.length === 0) return null;
  return (
    <div>
      <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{title}</h4>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {images.map((img, index) => (
          <div key={index} className="aspect-square rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 group relative cursor-pointer">
            <img 
              src={img} 
              alt={`${title} ${index + 1}`} 
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
          </div>
        ))}
      </div>
    </div>
  )
}