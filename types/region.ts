export interface Region {
  name: string
  code: string
  pincodes: string[]
  admins: string[]
  is_active: boolean
}

export interface AdminUser {
  id?: string;
  name: string;
  email: string;
  phone: string;
}