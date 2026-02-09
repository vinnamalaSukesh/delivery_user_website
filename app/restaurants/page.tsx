'use client'

import api from "@/components/request"
import { Restaurant } from "@/types/restaurant";
import { useQuery } from "@tanstack/react-query"
import { Clock, Leaf, MapPin, MoreHorizontal, Phone, Star, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Switch } from "@/components/ui/switch";

const RestaurantCard = ({ restaurant }: { restaurant: Restaurant }) => {
  
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-300 text-green-700 dark:bg-green-900 dark:text-green-400 border-green-200 dark:border-green-800';
      case 'pending':
        return 'bg-yellow-300 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
      case 'suspended':
        return 'bg-red-300 text-red-700 dark:bg-red-900 dark:text-red-400 border-red-200 dark:border-red-800';
      default:
        return 'bg-gray-300 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700';
    }
  };

  return (
    <div className="group relative w-80 flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      
      {/* <ImageCarousel images={restaurant.images} className="h-24 w-full">
        <div className="absolute top-3 right-3 flex gap-2 pointer-events-auto">
          <span className={`px-2.5 py-0.5 bg-gray-800 text-xs font-semibold rounded-full border uppercase tracking-wide ${getStatusColor(restaurant.status)}`}>
            {restaurant.status}
          </span>
        </div>
        {restaurant.is_pure_veg && (
          <div className="absolute top-3 left-3 bg-white dark:bg-gray-900 p-1.5 rounded-full shadow-sm" title="Pure Veg">
            <Leaf size={16} className="text-green-600 fill-green-100" />
          </div>
        )}
      </ImageCarousel> */}
      <div className="relative">
        <Carousel>
          <CarouselContent>
            {restaurant.images.map((image, index) => (
              <CarouselItem key={index}>
                <div className="relative h-24 w-full">
                  <img src={image} alt={`Restaurant Image ${index + 1}`} className="h-full w-full object-cover" />
                  {index === 0 && (
                    <div className="absolute top-3 right-3 flex gap-2 pointer-events-auto">
                      <span className={`px-2.5 py-0.5 bg-gray-800 text-xs font-semibold rounded-full border uppercase tracking-wide ${getStatusColor(restaurant.status)}`}>{restaurant.status}</span>
                    </div>
                  )}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
        <div className="absolute top-3 right-3 flex gap-2 pointer-events-auto">
          <span className={`px-2.5 py-0.5 bg-gray-800 text-xs font-semibold rounded-full border uppercase tracking-wide ${getStatusColor(restaurant.status)}`}>
            {restaurant.status}
          </span>
        </div>
        {restaurant.is_pure_veg && (
          <div className="absolute top-3 left-3 bg-white dark:bg-gray-900 p-1.5 rounded-full shadow-sm" title="Pure Veg">
            <Leaf size={16} className="text-green-600 fill-green-100" />
          </div>
        )}
      </div>

      {/* --- Card Body --- */}
      <div className="p-5 flex-1 flex flex-col">
        
        {/* Title & Rating */}
        <div className="flex justify-between items-start mb-2">
          <div>
            <Link href={`/seller/restaurants/${restaurant?.restaurant_id}`} className="text-lg font-bold text-gray-900 dark:text-white leading-tight group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {restaurant.name}
            </Link>
            <div className="flex items-center gap-1 mt-1 text-sm text-gray-500 dark:text-gray-400">
              <Star size={14} className="text-yellow-400 fill-yellow-400" />
              <span className="font-medium text-gray-700 dark:text-gray-200">{restaurant.rating.toFixed(1)}</span>
              <span className="text-xs">({restaurant.review_count} reviews)</span>
            </div>
          </div>
          
          {/* Open/Closed Indicator */}
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md border
            ${restaurant.is_open 
              ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800' 
              : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
            }`}
          >
            <Clock size={12} />
            {restaurant.is_open ? 'Open' : 'Closed'}
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
          {restaurant.description || "No description available."}
        </p>

        {/* Details Grid */}
        <div className="space-y-2 mt-auto">
          <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
            <MapPin size={16} className="mt-0.5 text-brand-500 shrink-0" />
            <span className="line-clamp-1 text-xs sm:text-sm">{restaurant.full_address}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <Phone size={16} className="text-brand-500 shrink-0" />
            <span className="text-xs sm:text-sm">{restaurant.contact_no}</span>
          </div>
        </div>
      </div>

      {/* --- Footer (Stats & Actions) --- */}
      <div className="bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 p-3 flex items-center justify-between text-xs sm:text-sm">
        
        {/* Features Icons */}
        <div className="flex gap-3">
            <div className={`flex items-center gap-1 ${restaurant.allow_table_booking ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400'}`} title="Table Booking">
                <UtensilsCrossed size={14} />
                <span className="hidden sm:inline font-medium">Dining</span>
            </div>
            <div className={`flex items-center gap-1 ${restaurant.allow_take_away ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400'}`} title="Takeaway">
                <span className="font-bold text-lg leading-none">🥡</span>
                <span className="hidden sm:inline font-medium">Pickup</span>
            </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3">
            {/* Commission display for Admins */}
            <span className="text-gray-500 dark:text-gray-400 font-mono text-xs">
              {restaurant.commission_rate}% Comm.
            </span>
            
            <button className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-full text-gray-500 dark:text-gray-400 transition-colors shadow-sm border border-transparent hover:border-gray-200 dark:hover:border-gray-600">
              <MoreHorizontal size={18} />
            </button>
        </div>
      </div>
    </div>
  )
}

const SwitchComponent = ({ label, checked, onCheckedChange }: { label: string, checked: boolean, onCheckedChange: (checked: boolean) => void }) => (
  <div className="flex items-center gap-2">
    <Switch checked={checked} onCheckedChange={onCheckedChange} />
    <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
  </div>
)

function Page() {
  const searchParams = useSearchParams() 
  const [filters, setFilters] = useState<
    { type: string; is_veg: boolean; is_open: boolean; latitude: number | null; longitude: number | null }
    >({ type: searchParams.get('type') || 'all', is_veg: false, is_open: false, latitude: null, longitude: null })
    
  const { data: restaurants } = useQuery({
      queryKey: ['restaurants', filters],
      queryFn: async () => {
          const res = await api.post('/food/restaurants/customer', filters)
          return res.data
      },
      staleTime: 1000 * 60 * 5
  })

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFilters((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    } else {
      console.log("Geolocation is not supported by this browser.");
    }
  }, []); 
  return (
    <div className="min-h-screen pt-[12vh] px-4">
      <h1 className="text-2xl font-bold mb-6">Restaurants</h1>
      <div className="flex items-center gap-6 mb-8">
        <SwitchComponent label="Vegetarian Only" checked={filters.is_veg} onCheckedChange={(checked) => setFilters(prev => ({ ...prev, is_veg: checked }))} />
        <SwitchComponent label="Takeaway" checked={filters.type === 'takeaway'} onCheckedChange={(checked) => setFilters(prev => ({ ...prev, type: checked ? 'takeaway' : 'all' }))} />
        <SwitchComponent label="Dine In" checked={filters.type === 'reservation'} onCheckedChange={(checked) => setFilters(prev => ({ ...prev, type: checked ? 'reservation' : 'all' }))} />
        <SwitchComponent label="Open Now" checked={filters.is_open} onCheckedChange={(checked) => setFilters(prev => ({ ...prev, is_open: checked }))} />
      </div>
      <div className="flex flex-wrap items-start justify-start gap-6">
        {restaurants?.map((restaurant: Restaurant) => (
          <RestaurantCard key={restaurant.restaurant_id} restaurant={restaurant} />
        ))}
      </div>
    </div>
  )
}

export default Page