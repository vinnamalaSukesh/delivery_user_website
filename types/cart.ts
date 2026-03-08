export interface Addon {
    name: string;
    price: number;
}

export interface AddonGroup {
    name: string;
    addons: Addon[];
}

export interface CartItem {
    store: string;
    item: string;
    name: string;
    variant: string;
    price: number;
    quantity: number;
    addons: AddonGroup[];
    metadata: Record<string, any>;
}

export interface Cart {
    _id: string;
    user: string;
    type: 'food' | 'grocery' | 'medicine';
    items: CartItem[];
    created_at: string;
    updated_at: string;
}
