'use client'

import api from "@/components/request";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useParams } from "next/navigation";
import { MapPin, Clock, Star, CheckCircle2, XCircle, Utensils, Banknote, Building2, Image as ImageIcon,ShieldCheck, AlertCircle, LayoutGrid, CheckCircle,AlertTriangle,ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { RestaurantDetail } from "@/types/restaurant";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
import dynamic from "next/dynamic";
import { Switch } from "@/components/ui/switch";
const MenuSection = dynamic(()=> import("./menu"))
const EditDetails = dynamic(()=> import('./edit'))

const SectionTitle = ({ icon: Icon, title }: { icon: any, title: string }) => (
  <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
    <Icon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
  </div>
);

const InfoRow = ({ label, value, isLink = false }: { label: string, value: any, isLink?: boolean }) => (
  <div className="flex justify-between items-start py-2">
    <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</span>
    {isLink && value ? (
      <a href={value} target="_blank" rel="noreferrer" className="text-sm text-brand-600 hover:underline text-right max-w-[60%] truncate">
        Open Link
      </a>
    ) : (
      <span className="text-sm text-gray-900 dark:text-gray-200 text-right max-w-[60%] font-medium break-words">
        {value !== null && value !== undefined && value !== '' ? value.toString() : 'N/A'}
      </span>
    )}
  </div>
);

const BooleanBadge = ({ value, trueText = "Yes", falseText = "No" }: { value: boolean, trueText?: string, falseText?: string }) => (
  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
    value 
      ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800" 
      : "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
  }`}>
    {value ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
    {value ? trueText : falseText}
  </span>
);

function RestaurantDetailPage() {
  const params = useParams();
  const id = params.id;
  const queryClient = useQueryClient();
  const [edit, setEdit] = useState(false);
  const [role, setRole] = useState('');
  const [tab, setTab] = useState<'menu' | 'orders' | 'reviews' | 'gallery' | 'waiters'>('menu');

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole');
    setRole(storedRole || '');
  }, []);

  const { data: restaurant, isLoading, isError } = useQuery<RestaurantDetail>({
    queryKey: ['adminRestaurant', id],
    queryFn: async () => {
      const res = await api(`/food/restaurant/${id}`)
      if(res.status === 200) {
        return res.data
      }
      return null;
    }
  });
  const [is_open, setIsOpen] = useState<boolean | null>(restaurant?.is_open ?? null);

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return {
          style: 'bg-green-500/20 border-green-400/30 text-green-100',
          icon: <CheckCircle className="w-3.5 h-3.5" />,
          label: 'Approved'
        };
      case 'pending':
        return {
          style: 'bg-amber-500/20 border-amber-400/30 text-amber-100',
          icon: <AlertTriangle className="w-3.5 h-3.5" />,
          label: 'Pending'
        };
      case 'rejected':
      case 'closed':
        return {
          style: 'bg-red-500/20 border-red-400/30 text-red-100',
          icon: <XCircle className="w-3.5 h-3.5" />,
          label: 'Rejected'
        };
      default:
        return {
          style: 'bg-gray-500/20 border-gray-400/30 text-gray-100',
          icon: <CheckCircle className="w-3.5 h-3.5" />,
          label: status
        };
      }
  };

  const updateOpenStatusMutation = useMutation({
    mutationFn: async (isOpen: boolean) => {
      const res = await api.put(`/food/restaurant/${restaurant?.restaurant_id}/toggle-open`, { is_open: isOpen });
      if(res.status === 200) {
        queryClient.invalidateQueries({ queryKey: ['adminRestaurant', id] });
        return res.data;
      } else {
        throw new Error('Failed to update open status');
      }
    }
  });

  useEffect(() => {
    if (is_open !== null) {
      updateOpenStatusMutation.mutate(is_open);
    }
  }, [is_open]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (isError || !restaurant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-500">
        <AlertCircle className="w-12 h-12 mb-2 text-red-500" />
        <p>Failed to load restaurant details.</p>
      </div>
    );
  }

  if(edit) {
    return <EditDetails restaurant={restaurant} setEdit={setEdit} />
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 pb-12 transition-colors duration-300">
      <div className="relative h-64 md:h-80 w-full bg-gray-200 dark:bg-gray-800">
        {restaurant.cover_image ? (
          <img 
            src={restaurant.cover_image} 
            alt={restaurant.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <ImageIcon className="w-16 h-16" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 container mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-brand-600 text-white text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                  {restaurant.store_code}
                </span>
                <BooleanBadge value={restaurant.is_open} trueText="Open Now" falseText="Closed" />
                {restaurant.is_pure_veg && (
                   <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
                     <span className="w-2 h-2 rounded-full bg-white"></span> Pure Veg
                   </span>
                )}
              </div>
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{restaurant.name}</h1>
              <div className="flex items-center gap-4 text-gray-200 text-sm md:text-base">
                <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {restaurant.city}, {restaurant.state}</span>
                <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-yellow-400 text-yellow-400" /> {restaurant.rating} ({restaurant.review_count} reviews)</span>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white rounded-lg text-sm font-medium transition-all duration-200">
                <MapPin className="w-4 h-4" />
                View on Map
              </button>

              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border backdrop-blur-md ${getStatusStyle(restaurant.status).style}`}>
                {getStatusStyle(restaurant.status).icon}
                <span className="text-sm font-semibold uppercase tracking-wide">
                  {getStatusStyle(restaurant.status).label}
                </span>
              </div>
              <button className="bg-yellow-700 p-2 rounded-md" onClick={() => setEdit(!edit)}>
                <FontAwesomeIcon icon={faEdit}/> Edit details
              </button>
              {role === 'seller' && (
                <div className="flex items-center p-1 rounded-full bg-white/10 border border-white/20">
                    <Switch checked={restaurant?.is_open || false}
                        onCheckedChange={(checked) => { setIsOpen(checked); }}
                    />
                    <span className="ml-3 text-sm font-medium text-brand-700 dark:text-brand-300">Restaurant Open</span>
                </div>)}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 -mt-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <SectionTitle icon={Utensils} title="Overview" />
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">
                {restaurant.description || "No description provided."}
              </p>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {restaurant.cuisine_types?.map((cuisine: string, idx: number) => (
                    <span key={idx} className="bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300 px-2 py-1 rounded text-xs font-medium border border-brand-100 dark:border-brand-800">
                      {cuisine}
                    </span>
                  ))}
                </div>
                <InfoRow label="Prep Time" value={`${restaurant.average_prep_time} mins`} />
                <InfoRow label="Cost for Two" value={`₹${restaurant.pricing_for_two}`} />
              </div>
            </div>

            {/* Location Card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <SectionTitle icon={MapPin} title="Location Details" />
              <div className="text-sm text-gray-600 dark:text-gray-300 mb-4 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                {restaurant.full_address}
                {restaurant.landmark && <div className="mt-1 text-gray-500 italic">Near {restaurant.landmark}</div>}
              </div>
              <InfoRow label="Pincode" value={restaurant.pincode} />
              <InfoRow label="Region ID" value={restaurant.region} />
              <InfoRow label="Coordinates" value={restaurant.location_coordinates ? `${restaurant.location_coordinates[0]}, ${restaurant.location_coordinates[1]}` : 'N/A'} />
              <InfoRow label="Google Maps" value={restaurant.google_maps_link} isLink />
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <SectionTitle icon={Clock} title="Operations" />
              <InfoRow label="Status" value={<BooleanBadge value={restaurant.status === 'approved'} trueText="Active" falseText={restaurant.status} />} />
              <InfoRow label="Phone" value={restaurant.contact_no} />
              <InfoRow label="Opening Time" value={restaurant.opening_time} />
              <InfoRow label="Closing Time" value={restaurant.closing_time} />
              
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <span className="text-xs text-gray-400 uppercase font-semibold">Operating Days</span>
                <div className="flex flex-wrap gap-1 mt-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                    const isOpen = restaurant.operating_days?.includes(day) || restaurant.operating_days?.includes(day.toLowerCase());
                    return (
                      <span key={day} className={`text-xs px-2 py-1 rounded ${
                        isOpen 
                          ? "bg-gray-800 text-white dark:bg-gray-200 dark:text-slate-900" 
                          : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600 line-through"
                      }`}>
                        {day}
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <SectionTitle icon={LayoutGrid} title="Service Settings" />
              <div className="grid grid-cols-1 gap-y-2">
                 <div className="flex justify-between items-center py-2 border-b border-gray-50 dark:border-gray-800/50">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Min Order Value</span>
                    <span className="font-mono font-medium dark:text-white">₹{restaurant.min_order_value}</span>
                 </div>
                 <div className="flex justify-between items-center py-2 border-b border-gray-50 dark:border-gray-800/50">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Packaging Charges</span>
                    <span className="font-mono font-medium dark:text-white">₹{restaurant.packaging_charges}</span>
                 </div>
                 <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Table Booking</span>
                    <BooleanBadge value={restaurant.allow_table_booking} trueText="Allowed" falseText="Not Allowed" />
                 </div>
                 {restaurant.allow_table_booking && (
                    <InfoRow label="Total Tables" value={restaurant.tables_for_booking.length} />
                 )}
                 <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Takeaway</span>
                    <BooleanBadge value={restaurant.allow_take_away} trueText="Available" falseText="Unavailable" />
                 </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <SectionTitle icon={ShieldCheck} title="Legal Information" />
              <InfoRow label="GST Number" value={restaurant.gst_number} />
              <InfoRow label="FSSAI Number" value={restaurant.fssai_number} />
              <InfoRow label="FSSAI Certificate" value={restaurant.fssai_certificate} isLink />
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <div className="flex justify-between items-center">
                   <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Commission Rate</span>
                   <span className="text-lg font-bold text-brand-600">{restaurant.commission_rate}%</span>
                </div>
              </div>
            </div>

            {/* Bank Card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                 <Building2 className="w-24 h-24 text-brand-500" />
               </div>
              <SectionTitle icon={Banknote} title="Banking Details" />
              
              <div className="mb-4">
                <span className="text-xs text-gray-400 block mb-1">Verification Status</span>
                <BooleanBadge value={restaurant.bank_verified} trueText="Verified Merchant" falseText="Verification Pending" />
              </div>

              <div className="space-y-1">
                <InfoRow label="Account Holder" value={restaurant.account_holder_name} />
                <InfoRow label="Bank Name" value={restaurant.bank_name} />
                <InfoRow label="Account No." value={restaurant.account_number} />
                <InfoRow label="IFSC Code" value={restaurant.ifsc_code} />
                <InfoRow label="Branch" value={restaurant.branch_name} />
                <InfoRow label="Type" value={restaurant.account_type} />
                <InfoRow label="UPI ID" value={restaurant.upi_id} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-start my-8">
          <div className="p-1 bg-gray-100 dark:bg-slate-800 rounded-xl inline-flex shadow-inner">
            {['Menu', 'Orders', 'Reviews', 'Gallery', 'Waiters'].map((section) => (
              <button 
                key={section}
                onClick={() => setTab(section.toLowerCase() as any)} 
                className={`
                  px-10 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ease-in-out
                  ${
                    tab === section.toLowerCase() 
                      ? "bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm ring-1 ring-black/5"
                      : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-slate-700/50"
                  }
                `}
              >
                {section}
              </button>
            ))}
          </div>
        </div>

        {tab === 'menu' && <MenuSection restaurant_id={restaurant.restaurant_id}/>}
        
        {tab === 'gallery' &&
        <div className="mt-6 mb-12 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
          <div className="space-y-8">
            <ImageSection title="Menu" images={restaurant.menu_images} />
            <ImageSection title="Food" images={restaurant.food_images} />
            <ImageSection title="Interior" images={restaurant.interior_images} />
            <ImageSection title="Kitchen" images={restaurant.kitchen_images} />
          </div>
        </div>
        }

      </div>
    </div>
  )
}

const ImageSection = ({ title, images }: { title: string, images: string[] }) => {
  if (!images || images.length === 0) return null;
  return (
    <div>
      <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider">{title}</h4>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {images.map((img, index) => (
          <div key={index} className="aspect-square rounded-lg overflow-hidden border border-gray-100 dark:border-gray-800 group relative">
            <img 
              src={img} 
              alt={`${title} ${index + 1}`} 
              className="w-full h-full object-cover group-hover:scale-110 transition duration-500" 
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default RestaurantDetailPage