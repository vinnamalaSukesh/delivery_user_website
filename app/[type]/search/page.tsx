"use client";

import { RestaurantCard } from "@/app/food/page";
import MenuItemCard from "@/components/menu/card";
import api from "@/components/request";
import { useInfiniteQuery, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams, useParams, useRouter, usePathname } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { useCartStore } from "@/store/cart";
import { AddonGroup, Cart, CartItem } from "@/types/cart";
import VariantSelectionModal from "@/components/menu/variantSelectionModal";
import { useTranslations } from 'next-intl';

const SearchPage = () => {
    const t = useTranslations('search');
    const searchParams = useSearchParams();
    const params = useParams();
    const router = useRouter();
    const pathname = usePathname();
    const query = searchParams.get('q') || '';
    const type = params.type;
    const [restaurantsRef, setRestaurantsRef] = useState<HTMLDivElement | null>(null);
    const [menuItemsRef, setMenuItemsRef] = useState<HTMLDivElement | null>(null);
    const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [isVariantModalOpen, setIsVariantModalOpen] = useState(false);
    const [selectedMenuItem, setSelectedMenuItem] = useState<any | null>(null);
    const [searchInput, setSearchInput] = useState(query);
    
    const queryClient = useQueryClient();
    const { cart, setCart } = useCartStore();

    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                    });
                },
                (error) => {
                    console.error("Error getting location:", error);
                    setLocationError(error.message);
                }
            );
        } else {
            console.log("Geolocation is not supported by this browser.");
            setLocationError("Geolocation is not supported");
        }
    }, []);

    useEffect(() => {
        setSearchInput(query);
    }, [query]);

    const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const nextQuery = searchInput.trim();
        const nextParams = new URLSearchParams(searchParams.toString());

        if (nextQuery) {
            nextParams.set('q', nextQuery);
        } else {
            nextParams.delete('q');
        }

        const qs = nextParams.toString();
        router.push(qs ? `${pathname}?${qs}` : pathname);
    };

    // Fetch cart data
    const { data: cartData, isLoading: isCartLoading } = useQuery<Cart>({
        queryKey: ['get-cart', 'food'],
        queryFn: async () => {
            const res = await api.get('/cart/food');
            return res.status === 200 ? res.data : null;
        },
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: 1,
    });

    useEffect(() => {
        if (cartData) {
            setCart(cartData);
        }
    }, [cartData, setCart]);

    // Cart mutation
    const cartMutation = useMutation({
        mutationFn: ({ type, item }: { type: 'add' | 'remove', item: any }) => api.put(`/cart/food/${type}`, item),
        onSuccess: (data) => {
            setCart(data.data);
            queryClient.invalidateQueries({queryKey: ['get-cart', 'food']});
        },
        onError: (error) => {
            console.error('Failed to update cart:', error);
        }
    });

    const handleOpenVariantModal = (item: any) => {
        setSelectedMenuItem(item);
        setIsVariantModalOpen(true);
    };
    
    const handleCloseVariantModal = () => {
        setSelectedMenuItem(null);
        setIsVariantModalOpen(false);
    };

    const handleUpdateCart = (item: any, quantity: number, variant?: any, addons?: AddonGroup[]) => {
        const variantPrice = variant?.discount_price || variant?.price || item.price || 0;
        const addonsPrice = addons?.reduce((total: number, addon: AddonGroup) => total + addon.addons.reduce((sum, a) => sum + a.price, 0), 0) || 0;
       
        // Handle both list item structure (id, restaurant_id) and full item structure (_id, restaurant.id)
        const itemId = item.id || item._id;
        const restaurantId = item.restaurant_id || item.restaurant?.id;
        
        const payloadItem = {
            store: restaurantId,
            item: itemId,
            variant: variant?.name,
            name: item.name,
            price: variantPrice + addonsPrice,
            preparation_time: variant?.preparation_time || 0,
            quantity: quantity > 0 ? quantity : 1,
            addons: addons || [],
            metadata: {}
        };

        if (quantity === 0) {
            cartMutation.mutate({ type: 'remove', item: payloadItem });
        } else {
            cartMutation.mutate({ type: 'add', item: payloadItem });
        }
    };

    useEffect(() => {
        document.body.style.overflow = isVariantModalOpen ? 'hidden' : 'unset';
        return () => { document.body.style.overflow = 'unset'; }
    }, [isVariantModalOpen]);

    // Fetch restaurants with infinite scroll
    const {
        data: restaurantsData,
        fetchNextPage: fetchNextRestaurants,
        hasNextPage: hasNextRestaurants,
        isFetchingNextPage: isFetchingNextRestaurants,
        isLoading: isLoadingRestaurants,
    } = useInfiniteQuery({
        queryKey: ['search-restaurants', query, location?.latitude, location?.longitude],
        queryFn: async ({ pageParam = 0 }) => {
            const response = await api.get('/search/restaurants', {
                params: {
                    q: query,
                    skip_res: pageParam,
                    limit: 10,
                    latitude: location?.latitude,
                    longitude: location?.longitude,
                }
            });
            return response.data;
        },
        getNextPageParam: (lastPage, allPages) => {
            const totalFetched = allPages.reduce((sum, page) => sum + page.restaurants.length, 0);
            return totalFetched < lastPage.count ? totalFetched : undefined;
        },
        enabled: !!location && type === 'global',
        initialPageParam: 0,
    });

    // Fetch menu items with infinite scroll
    const {
        data: menuItemsData,
        fetchNextPage: fetchNextMenuItems,
        hasNextPage: hasNextMenuItems,
        isFetchingNextPage: isFetchingNextMenuItems,
        isLoading: isLoadingMenuItems,
    } = useInfiniteQuery({
        queryKey: ['search-menu-items', query, location?.latitude, location?.longitude],
        queryFn: async ({ pageParam = 0 }) => {
            const response = await api.get('/search/menu-items', {
                params: {
                    q: query,
                    skip_items: pageParam,
                    limit: 10,
                    latitude: location?.latitude,
                    longitude: location?.longitude,
                }
            });
            return response.data;
        },
        getNextPageParam: (lastPage, allPages) => {
            const totalFetched = allPages.reduce((sum, page) => sum + page.menu_items.length, 0);
            return totalFetched < lastPage.count ? totalFetched : undefined;
        },
        enabled: !!location && type === 'global',
        initialPageParam: 0,
    });

    // Set up intersection observers for infinite scrolling
    useEffect(() => {
        if (!restaurantsRef || !hasNextRestaurants || isFetchingNextRestaurants) return;
        
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    fetchNextRestaurants();
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(restaurantsRef);
        return () => observer.disconnect();
    }, [restaurantsRef, hasNextRestaurants, isFetchingNextRestaurants, fetchNextRestaurants]);

    useEffect(() => {
        if (!menuItemsRef || !hasNextMenuItems || isFetchingNextMenuItems) return;
        
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    fetchNextMenuItems();
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(menuItemsRef);
        return () => observer.disconnect();
    }, [menuItemsRef, hasNextMenuItems, isFetchingNextMenuItems, fetchNextMenuItems]);

    // Flatten paginated data
    const allRestaurants = restaurantsData?.pages.flatMap(page => page.restaurants) ?? [];
    const allMenuItems = menuItemsData?.pages.flatMap(page => page.menu_items) ?? [];

    // Create cart items map for quick lookup
    const cartItemsMap = useMemo(() => {
        return cart?.items?.reduce((acc, item) => {
            const itemId = typeof item.item === 'object' ? (item.item as any).id : item.item;
            acc[itemId] = item;
            return acc;
        }, {} as Record<string, CartItem>);
    }, [cart?.items]);

    const searchForm = (
        <form onSubmit={handleSearchSubmit} className="mb-5">
            <div className="flex w-full gap-2">
                <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-slate-700"
                />
                <button
                    type="submit"
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                    {t('searchButton')}
                </button>
            </div>
        </form>
    );

    

    if (type !== 'global') {
        return (
            <main className="container mx-auto p-4 md:p-6 lg:p-8 pt-[10vh] min-h-screen">
                {searchForm}
                <div className="text-center p-8 text-brand-700 dark:text-brand-300">{t('categoryNotAvailable')}</div>
            </main>
        );
    }

    if (!location && !locationError) {
        return (
            <main className="container mx-auto p-4 md:p-6 lg:p-8 pt-[10vh] min-h-screen">
                {searchForm}
                <div className="text-center p-8 text-brand-700 dark:text-brand-300">{t('gettingLocation')}</div>
            </main>
        );
    }

    if (locationError) {
        return (
            <main className="container mx-auto p-4 md:p-6 lg:p-8 pt-[10vh] min-h-screen">
                {searchForm}
                <div className="text-center p-8 text-brand-700 dark:text-brand-300">{t('locationRequired')}</div>
            </main>
        );
    }

    if (isLoadingRestaurants || isLoadingMenuItems) {
        return (
            <main className="container mx-auto p-4 md:p-6 lg:p-8 pt-[10vh] min-h-screen">
                {searchForm}
                <div className="text-center p-8 text-brand-700 dark:text-brand-300">{t('loadingResults')}</div>
            </main>
        );
    }

    return (
        <main className="container mx-auto p-4 md:p-6 lg:p-8 pt-[10vh] mt-[10vh] min-h-screen">
            {searchForm}

            <h1 className="text-2xl md:text-3xl font-bold mb-6 text-brand-900 dark:text-brand-100">
                {query ? t('resultsFor', { query }) : t('nearbyRestaurantsAndDishes')}
            </h1>
            <div className="flex flex-col space-y-3">
                <section>
                    <h2 className="text-xl md:text-2xl font-bold mb-4 text-brand-800 dark:text-brand-200">{t('restaurants')}</h2>
                    {allRestaurants && allRestaurants.length > 0 ? (
                        <div className="flex overflow-x-scroll space-x-4 pb-4 scrollbar-thin scrollbar-thumb-brand-400 scrollbar-track-brand-100 dark:scrollbar-thumb-brand-600 dark:scrollbar-track-brand-900">
                            {allRestaurants.map(restaurant => (
                                <RestaurantCard key={restaurant.restaurant_id} restaurant={restaurant} />
                            ))}
                            {hasNextRestaurants && (
                                <div ref={setRestaurantsRef} className="shrink-0 w-72 md:w-80 flex items-center justify-center">
                                    {isFetchingNextRestaurants && (
                                        <div className="text-brand-600 dark:text-brand-400">{t('loadingMore')}</div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <p className="text-brand-500 dark:text-brand-400">{t('noRestaurantsFound')}</p>
                    )}
                </section>

                <section>
                    <h2 className="text-xl md:text-2xl font-bold mb-4 text-brand-800 dark:text-brand-200">{t('dishes')}</h2>
                     {allMenuItems && allMenuItems.length > 0 ? (
                        <div className="flex overflow-x-scroll space-x-4 pb-4 scrollbar-thin scrollbar-thumb-brand-400 scrollbar-track-brand-100 dark:scrollbar-thumb-brand-600 dark:scrollbar-track-brand-900">
                            {allMenuItems.map(item => (
                                <MenuItemCard 
                                    key={item.id} 
                                    item={item}
                                    cartItem={cartItemsMap?.[item.id]}
                                    onUpdateCart={handleUpdateCart}
                                    onSelectVariant={handleOpenVariantModal}
                                />
                            ))}
                            {hasNextMenuItems && (
                                <div ref={setMenuItemsRef} className="shrink-0 w-72 md:w-80 flex items-center justify-center">
                                    {isFetchingNextMenuItems && (
                                        <div className="text-brand-600 dark:text-brand-400">{t('loadingMore')}</div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <p className="text-brand-500 dark:text-brand-400">{t('noDishesFound')}</p>
                    )}
                </section>
            </div>

            {isVariantModalOpen && selectedMenuItem && (
                <VariantSelectionModal 
                    item={selectedMenuItem}
                    onClose={handleCloseVariantModal}
                    onAddToCart={handleUpdateCart}
                />
            )}
        </main>
    );
};

export default SearchPage;
