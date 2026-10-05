'use client'

import api from "@/components/request"
import { Restaurant } from "@/types/restaurant";
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Bike, Clock, Leaf, MapPin, MoreHorizontal, Phone, ShoppingBag, Star, Utensils, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { useState, memo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Switch } from "@/components/ui/switch";
import { calculateDistance } from "@/lib/distanceCalculate";
import { useLocationStore } from "@/store/location";
import { useTranslations } from 'next-intl';

export const RestaurantCard = memo(({ restaurant, lat, lng }: { restaurant: Restaurant, lat?: number, lng?: number }) => {
  const t = useTranslations('food.listing');

  return (
    <div className="group relative flex w-80 flex-col overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-zinc-900 dark:border dark:border-zinc-800">
      
      <div className="relative h-60 w-full bg-gray-100 dark:bg-zinc-800">
        <Carousel className="h-60 w-full">
          <CarouselContent className="h-60 ml-0">
            {restaurant.images.length > 0 ? (
              restaurant.images.map((image, index) => (
                <CarouselItem key={index} className="pl-0 h-full">
                  <div className="relative h-full w-full">
                    <Image 
                      src={image} 
                      alt={restaurant.name} 
                      fill
                      sizes="(max-width: 768px) 100vw, 320px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105" 
                      priority={index === 0}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                </CarouselItem>
              ))
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">
                <Utensils size={32} />
              </div>
            )}
          </CarouselContent>
          <div className="opacity-0 transition-opacity group-hover:opacity-100">
            <CarouselPrevious className="left-2 bg-white/80 hover:bg-white text-zinc-800" />
            <CarouselNext className="right-2 bg-white/80 hover:bg-white text-zinc-800" />
          </div>
        </Carousel>

        <div className="absolute top-3 right-3 z-10">
          <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold backdrop-blur-md shadow-sm border ${
            restaurant.is_open 
              ? 'bg-white/90 text-green-700 border-green-200 dark:bg-green-900/80 dark:text-green-100 dark:border-green-700' 
              : 'bg-white/90 text-red-600 border-red-200 dark:bg-red-900/80 dark:text-red-100 dark:border-red-700'
          }`}>
            <Clock size={12} className="stroke-[3px]" />
            {restaurant.is_open ? t('open') : t('closed')}
          </span>
        </div>

        {restaurant.is_pure_veg && (
          <div className="absolute top-3 left-3 z-10" title={t('pureVeg')}>
            <span className="flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700 border border-green-200 shadow-sm dark:bg-green-900 dark:text-green-300 dark:border-green-700">
              <Leaf size={12} className="fill-green-600 text-green-600" />
              {t('pureVeg')}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        
        <div className="mb-1 flex items-start justify-between">
          <Link href={`/food/${restaurant.restaurant_id}`} className="block">
            <h3 className="line-clamp-1 text-lg font-bold text-zinc-900 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
              {restaurant.name}
            </h3>
          </Link>
          <div className="flex items-center gap-1 rounded-md bg-green-50 px-1.5 py-0.5 dark:bg-green-900/30">
            <Star size={12} className="fill-green-600 text-green-600 dark:text-green-400 dark:fill-green-400" />
            <span className="text-sm font-bold text-green-700 dark:text-green-400">
              {restaurant.rating.toFixed(1)}
            </span>
            <span className="text-[10px] text-zinc-400">
              ({restaurant.review_count})
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <div className="flex gap-3 text-zinc-400">
            {restaurant.allow_take_away && (
              <div className="group/icon flex flex-col items-center gap-0.5" title={t('takeawayAvailable')}>
                <ShoppingBag size={18} className="text-zinc-600 dark:text-zinc-300" />
              </div>
            )}
            {restaurant.allow_table_booking && (
              <div className="group/icon flex flex-col items-center gap-0.5" title={t('dineInAvailable')}>
                <Utensils size={18} className="text-zinc-600 dark:text-zinc-300" />
              </div>
            )}
            {lat && lng && (
              <span>{t('kmAway', { distance: calculateDistance(lat, lng, restaurant.location_coordinates.lat, restaurant.location_coordinates.long) })}</span>
            )}
          </div>

          {/* View Menu Button */}
          <Link
            href={`/food/${restaurant.restaurant_id}`}
            className="flex items-center gap-1 text-sm font-bold text-brand-600 transition-all hover:gap-2 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
          >
            {t('viewMenu')} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
});

RestaurantCard.displayName = 'RestaurantCard';


const SwitchComponent = ({ label, checked, onCheckedChange }: { label: string, checked: boolean, onCheckedChange: (checked: boolean) => void }) => (
  <div className="flex flex-col-reverse md:flex-row items-start gap-2">
    <Switch checked={checked} onCheckedChange={onCheckedChange} />
    <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
  </div>
)

function RestaurantsContent() {
  const t = useTranslations('food.listing');
  const searchParams = useSearchParams()
  const [filters, setFilters] = useState<
    { type: string; is_pure_veg: boolean; is_open: boolean }
    >({ type: searchParams.get('type') || 'all', is_pure_veg: false, is_open: false })

  // Sourced from LocationBootstrap's silent IP-based lookup (or a precise GPS
  // upgrade if the person explicitly requested one elsewhere) - this page
  // never requests location itself. Used only for an optional "X km away"
  // display, so having none just means restaurants show without distances.
  const sharedLocation = useLocationStore((s) => s.location);
  const locationSource = useLocationStore((s) => s.source);
  const locationBootstrapping = useLocationStore((s) => s.bootstrapping);
  const ipError = useLocationStore((s) => s.ipError);
  const gpsError = useLocationStore((s) => s.gpsError);
  const gpsDenied = useLocationStore((s) => s.gpsDenied);

  // Computed directly from the store on every render (not copied into local
  // state via an effect) so the very first query fired after bootstrapping
  // finishes already has the final lat/lng - avoiding a null-then-real
  // double-fetch from queryKey changing a render later.
  const queryFilters = {
    ...filters,
    latitude: sharedLocation?.lat ?? null,
    longitude: sharedLocation?.lng ?? null,
  };

  const { data: restaurants } = useQuery({
      queryKey: ['restaurants', queryFilters],
      queryFn: async () => {
          const res = await api.post('/food/restaurants/customer', queryFilters)
          return res.data
      },
      // Waits for LocationBootstrap's one-time IP lookup to settle (whether
      // or not it finds anything) before firing at all.
      enabled: !locationBootstrapping,
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 10,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
  })

  return (
    <div className="min-h-screen pt-[12vh] px-8">
      <h1 className="text-2xl font-bold mb-2">{t('title')}</h1>
      <p className="mb-4 text-xs text-gray-400">
        {sharedLocation
          ? `lat: ${sharedLocation.lat}, long: ${sharedLocation.lng} (source: ${locationSource})`
          : locationBootstrapping
            ? 'Detecting location...'
            : 'Location not detected'}
      </p>
      {!sharedLocation && !locationBootstrapping && gpsDenied && (
        // PERMISSION_DENIED can never be re-prompted by calling the API
        // again - only the person changing it in their browser can fix it,
        // so say that instead of a pointless raw error/retry button.
        <p className="mb-4 text-xs text-amber-500">
          Location is blocked for this site. Click the icon next to your browser&apos;s address bar, allow location,
          then reload this page.
        </p>
      )}
      {!sharedLocation && !locationBootstrapping && !gpsDenied && (ipError || gpsError) && (
        <p className="mb-4 text-xs text-red-400">
          {gpsError ? `GPS: ${gpsError}` : null}
          {gpsError && ipError ? ' | ' : null}
          {ipError ? `IP lookup: ${ipError}` : null}
        </p>
      )}
      <div className="flex items-center gap-6 mb-8">
        <SwitchComponent label={t('vegOnly')} checked={filters.is_pure_veg} onCheckedChange={(checked) => setFilters(prev => ({ ...prev, is_pure_veg: checked }))} />
        <SwitchComponent label={t('takeAway')} checked={filters.type === 'takeaway'} onCheckedChange={(checked) => setFilters(prev => ({ ...prev, type: checked ? 'takeaway' : 'all' }))} />
        <SwitchComponent label={t('dineIn')} checked={filters.type === 'reservation'} onCheckedChange={(checked) => setFilters(prev => ({ ...prev, type: checked ? 'reservation' : 'all' }))} />
        <SwitchComponent label={t('openNow')} checked={filters.is_open} onCheckedChange={(checked) => setFilters(prev => ({ ...prev, is_open: checked }))} />
      </div>
      <div className="flex flex-wrap items-start justify-start gap-6">
        {restaurants?.map((restaurant: Restaurant) => (
          <RestaurantCard key={restaurant.restaurant_id} restaurant={restaurant} lat={sharedLocation?.lat} lng={sharedLocation?.lng} />
        ))}
      </div>
    </div>
  )
}

function Page() {
  const t = useTranslations('food.listing');
  return (
    <Suspense fallback={
      <div className="min-h-screen pt-[12vh] px-8">
        <h1 className="text-2xl font-bold mb-6">{t('title')}</h1>
        <div className="flex items-center justify-center py-20">
          <div className="text-gray-500">{t('loading')}</div>
        </div>
      </div>
    }>
      <RestaurantsContent />
    </Suspense>
  )
}

export default Page