export interface MenuDetails {
    _id: string;
    name: string;
    description: string;
    category: { id: string; name: string; }
    is_veg: boolean;
    is_contains_egg: boolean;
    spice_level: 'none' | 'mild' | 'medium' | 'hot';
    images?: string[];
    is_available: boolean;
    tax_rate: number;
    restaurant: { id: string; name: string; }
    variants: {
        name: string;
        price: number;
        discount_price?: number;
        calories: number;
        preparation_time: number;
        in_stock: boolean;
        addon_groups: {
            name: string;
            min: number;
            max: number;
            addons: {
                name: string;
                price: number;
                is_veg: boolean;
                is_contains_egg: boolean;
            }[];
        }[];
    }[]
}
export interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    images?: string[];
    restaurant_id: string;
    category_id: string;
    is_veg: boolean;
    is_contains_egg: boolean;
    spice_level: 'none' | 'mild' | 'medium' | 'hot';
    is_available: boolean;
    variants: number
}