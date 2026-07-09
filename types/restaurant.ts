export interface TableForBooking {
  capacity: number;
  images: string[];
  tag: string;
  description: string;
  booking_charges: number;
}
export interface Restaurant {
  restaurant_id: string;
  name: string;
  description: string;
  contact_no: string;
  is_pure_veg: boolean;
  full_address: string;
  region_id: string;
  allow_table_booking: boolean;
  allow_take_away: boolean;
  commission_rate: number;
  is_open: boolean;
  status: 'pending' | 'approved' | 'rejected';
  rating: number;
  review_count: number;
  images: string[];
  location_coordinates: { long: number; lat: number };
}
export interface RestaurantDetail {
    restaurant_id: string
    store_id: string
    store_code: string
    full_address: string;
    landmark: string;
    city: string;
    state: string;
    pincode: string;
    google_maps_link: string;
    location_coordinates: { long: number; lat: number };
    contact_no: string;
    opening_time: string;
    closing_time: string;
    operating_days: string[];
    is_open: boolean;
    status: 'approved' | 'pending' | 'rejected';
    region: string;
    name: string;
    description: string;
    cuisine_types: string[];
    search_tags: string[];
    is_pure_veg: boolean;
    average_prep_time: number;
    pricing_for_two: number;
    min_order_value: number;
    packaging_charges: number;
    cover_image: string;
    menu_images: string[];
    kitchen_images: string[];
    interior_images: string[];
    food_images: string[];
    rating: number;
    review_count: number;
    allow_table_booking: boolean;
    allow_take_away: boolean;
    tables_for_booking: TableForBooking[];
    fssai_number: string;
    fssai_certificate: string;
    gst_number: string;
    commission_rate: number;
    account_holder_name: string;
    account_number: string;
    bank_name: string;
    branch_name: string;
    ifsc_code: string;
    account_type: string;
    upi_id: string;
    bank_verified: boolean;
}