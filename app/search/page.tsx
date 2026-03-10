"use client";
import React, { useState, useEffect } from 'react';
import api from '@/components/request';
import { Restaurant } from '@/types/restaurant';
import {MenuDetails} from '@/types/menu';
import RestaurantCard from '@/components/restaurant/card';
import MenuItemCard from '@/components/menu/card';
import {debounce} from '@/lib/debounce';

const SearchPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [menuItems, setMenuItems] = useState<MenuDetails[]>([]);
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    useEffect(() => {
        if (debouncedSearchTerm) {
            api.get(`/search?q=${debouncedSearchTerm}`).then(response => {
                setRestaurants(response.data.restaurants);
                setMenuItems(response.data.menu_items);
            });
        } else {
            setRestaurants([]);
            setMenuItems([]);
        }
    }, [debouncedSearchTerm]);
    return (
        <div className="container mx-auto p-4">
            <input
                type="search"
                placeholder="Search for restaurants and dishes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mb-4"
            />

            <div>
                <h2 className="text-2xl font-bold mb-4">Restaurants</h2>
                <div className="flex overflow-x-auto space-x-4 pb-4">
                    {restaurants.map(restaurant => (
                        <div key={restaurant.id} className="min-w-[300px]">
                            <RestaurantCard restaurant={restaurant} />
                        </div>
                    ))}
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-bold mt-8 mb-4">Dishes</h2>
                <div className="flex overflow-x-auto space-x-4 pb-4">
                    {menuItems.map(item => (
                        <div key={item.id} className="min-w-[300px]">
                            <MenuItemCard item={item} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SearchPage;
