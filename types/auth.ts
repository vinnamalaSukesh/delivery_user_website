export interface User {
  _id: string;
  email: string;
  name: string;
  phone: string;
  is_active: boolean;
  roles: string[];
  restaurant_id: string | null;
}