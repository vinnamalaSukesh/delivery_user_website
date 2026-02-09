'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic';
import BasicInfo from '../../../../components/restaurantForm/basicInfo'
const Location = dynamic(() => import('../../../../components/restaurantForm/location'))
const AdditionalDetails = dynamic(() => import('../../../../components/restaurantForm/additionalDetails'))
const Gallery = dynamic(() => import('../../../../components/restaurantForm/Gallery'))
const BankDetails = dynamic(() => import('../../../../components/restaurantForm/bankDetails'))
const Tables = dynamic(() => import('@/components/restaurantForm/tables'))

import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { RestaurantDetail, RestaurantForm } from '@/types/restaurant';
import api from '@/components/request';

const STEPS = [ 'Basic Info', 'Location & Hours', 'Additional Details', 'Gallery', 'Payments', 'Tables for Booking' ];

function Page({restaurant, setEdit}: {restaurant: RestaurantDetail, setEdit: React.Dispatch<React.SetStateAction<boolean>>}) {
  const [tab, setTab] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const progress = ((tab + 1) / STEPS.length) * 100;

  const [formDetails, setFormDetails] = useState<RestaurantForm>({
    restaurant_id: "",
    store_id: "",
    store_code: "",

    name: "",
    description: "",
    cuisine_types: [],
    search_tags: [],
    is_pure_veg: false,
    contact_no: "",

    full_address: "",
    city: "",
    state: "",
    pincode: "",
    landmark: "",
    google_maps_link: "",
    location_coordinates: [0, 0], 
    region_id: '',

    opening_time: "",
    closing_time: "",
    operating_days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],

    average_prep_time: 15,
    min_order_value: 100,
    packaging_charges: 10,
    pricing_for_two: 450, 
    
    fssai_number: "",
    gst_number: "",
    fssai_certificate: "",

    cover_image: null,
    menu_images: [],
    food_images: [],
    kitchen_images: [],
    interior_images: [],
    allow_take_away: true,
    allow_table_booking: true,

    tables_for_booking: [],

    account_holder_name: "",
    account_number: "",
    bank_name: "",
    branch_name: "",
    ifsc_code: "",
    account_type: "",
    upi_id: "",
    commission_rate: 0
  });

  useEffect(() => {
    if (restaurant) {
        setFormDetails({ ...formDetails, ...restaurant });
    }
  }, [restaurant]);

  const handleNext = () => {
    if (tab < STEPS.length - 1) setTab(tab + 1);
  };

  const handleBack = () => {
    if (tab > 0) setTab(tab - 1);
  };
  const queryClient = useQueryClient();
  const updateMutation = useMutation({
    mutationFn: async (payload: RestaurantForm) => {
      const response = await api.put(`/food/restaurant/${restaurant.restaurant_id}`, payload);
      return response
    },
    onSuccess: () => {
      setEdit(false);
      queryClient.invalidateQueries({ queryKey: ['adminRestaurant', restaurant.restaurant_id] })
    },
    onError: (error) => {
      console.error("Error updating restaurant:", error);
    },
  });

  const getUpdatedFields = (original: any, current: any) => {
    const changes: any = {};

    Object.keys(current).forEach((key) => {
      const originalValue = original[key];
      const currentValue = current[key];

      if(key === 'region_id') {

      }

      else if (Array.isArray(currentValue) && Array.isArray(originalValue)) {
        if (JSON.stringify(originalValue) !== JSON.stringify(currentValue)) {
          changes[key] = currentValue;
        }
      }
      else if (
        typeof currentValue === 'object' &&
        currentValue !== null &&
        originalValue !== null
      ) {
         if (JSON.stringify(originalValue) !== JSON.stringify(currentValue)) {
           changes[key] = currentValue;
         }
      }
      else if (originalValue !== currentValue) {
        changes[key] = currentValue;
      }
    });

    return changes;
  };

  const handleSubmit = async () => {
    // setIsSubmitting(true);
    const payload = getUpdatedFields(restaurant, formDetails);
    updateMutation.mutate(payload)
  }
  return (
    <div className="max-w-5xl mx-auto">
      <div className="">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Update Restaurant</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Join our network and start growing your business.</p>
      </div>

      <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mb-8 overflow-hidden">
        <div 
          className="bg-brand-600 h-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto no-scrollbar mb-8">
        {STEPS.map((step, index) => (
          <button
            key={index}
            onClick={() => setTab(index)}
            className={`flex-shrink-0 px-6 py-4 text-sm font-bold border-b-2 transition-all duration-200 ${
              index === tab 
                ? 'border-brand-600 text-brand-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <span className={`inline-flex items-center justify-center w-6 h-6 mr-2 rounded-full text-xs ${
               index <= tab ? 'bg-brand-100 text-brand-600' : 'bg-gray-100 text-gray-400'
            }`}>
              {index + 1}
            </span>
            {step}
          </button>
        ))}
      </div>

      {tab === 0 ? <BasicInfo formDetails={formDetails} setFormDetails={setFormDetails} /> 
      :tab === 1 ? <Location formDetails={formDetails} setFormDetails={setFormDetails} /> 
      :tab === 2 ? <AdditionalDetails formDetails={formDetails} setFormDetails={setFormDetails} /> 
      :tab === 3 ? <Gallery formDetails={formDetails} setFormDetails={setFormDetails} />
      :tab === 4 ? <BankDetails formDetails={formDetails} setFormDetails={setFormDetails} /> 
      :tab === 5 ? <Tables formDetails={formDetails} setFormDetails={setFormDetails} />
      : null}

      <div className="mt-10 flex items-center justify-between bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-lg">
        <button
          onClick={handleBack}
          disabled={tab === 0}
          className={`flex items-center px-6 py-3 rounded-xl font-bold transition-all ${
            tab === 0 
              ? "opacity-0 cursor-default" 
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
        >
          <ChevronLeft className="mr-2 h-5 w-5" />
          Previous
        </button>

        <div className="hidden md:block text-sm text-gray-400 font-medium">
          Step {tab + 1} of {STEPS.length}: {STEPS[tab]}
        </div>

        {tab === STEPS.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex items-center px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg shadow-brand-200 dark:shadow-none transition-all transform hover:-translate-y-0.5 disabled:bg-gray-400"
          >
            {isSubmitting ? "Processing..." : "Confirm & Update"}
            {!isSubmitting && <Check className="ml-2 h-5 w-5" />}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center px-8 py-3 bg-gray-900 dark:bg-brand-600 hover:bg-black dark:hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg transition-all transform hover:-translate-y-0.5"
          >
            Next Step
            <ChevronRight className="ml-2 h-5 w-5" />
          </button>
        )}
      </div>

    </div>
  )
}
export default Page