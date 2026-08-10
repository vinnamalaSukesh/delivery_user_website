export interface RestaurantCard {
  type: 'restaurant';
  id: string;
  name: string;
  cuisine_types: string[];
  is_pure_veg: boolean;
  rating: number;
  review_count: number;
  allow_table_booking: boolean;
  opening_time: string;
  closing_time: string;
  full_address: string;
  cover_image?: string;
}

export interface MenuItemCard {
  type: 'menu_item';
  id: string;
  name: string;
  restaurant_id: string;
  restaurant_name: string | null;
  price: number;
  spice_level: 'none' | 'mild' | 'medium' | 'hot';
  is_veg: boolean;
  is_contains_egg: boolean;
  rating: number;
  images: string[];
}

export type ChatResultCard = RestaurantCard | MenuItemCard;

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  image?: string;
  results?: ChatResultCard[];
}

export interface ChatApiRequest {
  prompt: string;
  image?: string;
  language?: string;
  lat?: number;
  long?: number;
  thread_id?: string;
}

export interface ChatApiResponse {
  intent: string;
  reply: string;
  thread_id: string;
  results?: ChatResultCard[];
}