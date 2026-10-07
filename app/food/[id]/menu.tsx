'use client'

import api from "@/components/request"
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faLeaf, faEgg, faFire, faImage, faBan, faTimes } from "@fortawesome/free-solid-svg-icons"
import { useState, useEffect, useMemo, memo, useRef } from "react"
import { SlidersHorizontal, ShoppingBag, Plus, X, Minus, Trash2, Loader2 } from "lucide-react"
import Image from "next/image"
import FilterContent from "./filters"
import { useCartStore } from "@/store/cart"
import { AddonGroup, Cart, CartItem } from "@/types/cart"
import VariantSelectionModal from "@/components/menu/variantSelectionModal"
import { useAuthStore } from "@/store/auth"
import { useLoginSidebar } from "@/components/LoginSidebarContext"
import { useTranslations } from "next-intl"

interface Categories {
    _id: string;
    name: string;
}
interface FilterState {
    search: string;
    is_veg: boolean;
    is_contains_egg: boolean;
    in_stock: boolean;
    selected_categories: string[];
    spice_levels: string[];
    min_price: number;
    max_price: number;
}

const SpiceIndicator = ({ level }: { level: string }) => {
    const t = useTranslations('food.menu');
    if (!level || level === 'NONE') return null;
    const count = level === 'HIGH' ? 3 : level === 'MEDIUM' ? 2 : 1;
    const color = level === 'HIGH' ? 'text-red-600' : 'text-orange-500';
    return (
        <div className="flex gap-0.5" title={t('spiceLevel', { level })}>
            {Array.from({ length: count }).map((_, i) => (
                <FontAwesomeIcon key={i} icon={faFire} className={`w-3 h-3 ${color}`} />
            ))}
        </div>
    );
};

const DietBadge = ({ isVeg, hasEgg }: { isVeg: boolean, hasEgg: boolean }) => {
    const t = useTranslations('food.menu');
    if (hasEgg) return <span className="text-[10px] md:text-xs font-bold text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded border border-yellow-200"><FontAwesomeIcon icon={faEgg} /> {t('egg')}</span>;
    if (isVeg) return <span className="text-[10px] md:text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded border border-green-200"><FontAwesomeIcon icon={faLeaf} /> {t('veg')}</span>;
    return <span className="text-[10px] md:text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded border border-red-200"><FontAwesomeIcon icon={faLeaf} /> {t('nonVeg')}</span>;
};

export const MenuCard = memo(({ item, cartItem, onUpdateCart, onSelectVariant }: { 
    item: any, 
    cartItem: CartItem | undefined,
    onUpdateCart: (item: any, quantity: number, variant?: any, addons?: AddonGroup[]) => void,
    onSelectVariant: (item: any) => void,
}) => {
    const t = useTranslations('food.menu');
    const { user } = useAuthStore();
    const { openLoginSidebar } = useLoginSidebar();
    const [isLoading, setIsLoading] = useState(false);
    const mainImage = item.images && item.images.length > 0 ? item.images[0] : null;
    const price = item.min_price || 250;
    const quantity = cartItem?.quantity || 0;

    const isAvailable = (() => {
        if (!item.is_available) return false;

        const now = new Date();
        const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });
        
        if (item.available_days && item.available_days.length > 0) {
            if (!item.available_days.includes(currentDay)) return false;
        }

        if (item.available_times && item.available_times.length > 0) {
            const currentMinutes = now.getHours() * 60 + now.getMinutes();
            const isTimeValid = item.available_times.some((timeSlot: any) => {
                const [startHour, startMinute] = timeSlot.start_time.split(':').map(Number);
                const [endHour, endMinute] = timeSlot.end_time.split(':').map(Number);
                const startTotal = startHour * 60 + startMinute;
                const endTotal = endHour * 60 + endMinute;
                
                if (endTotal < startTotal) {
                     return currentMinutes >= startTotal || currentMinutes <= endTotal;
                }
                return currentMinutes >= startTotal && currentMinutes <= endTotal;
            });
            if (!isTimeValid) return false;
        }
        return true;
    })();

    const getItemFullDetails = async () => {
        const response = await api.get(`/food/menu/menu/${item.id}`);
        return response.data;
    };

    const handleAddClick = () => {
        // Check if user is logged in
        if (!user) {
            openLoginSidebar();
            return;
        }
        
        setIsLoading(true);
        
        if (!item.variants || item.variants.length === 0) {
            // Item has no variants, add directly using item's base price (min_price)
            // Create a dummy variant object for consistency with onUpdateCart's expectations
            onUpdateCart(item, 1, { name: 'Default', price: item.min_price, discount_price: item.min_price, preparation_time: 0 }, []);
            setIsLoading(false);
        } else if (item.variants.length === 1 && (!item.variants[0].addon_groups || item.variants[0].addon_groups.length === 0)) {
            // Item has exactly one variant with no addons, add directly
            onUpdateCart(item, 1, item.variants[0], []);
            setIsLoading(false);
        } else {
            getItemFullDetails().then(fullItem => {
                onSelectVariant(fullItem);
            }).catch(error => {
                console.error("Failed to fetch item details:", error);
            }).finally(() => {
                setIsLoading(false);
            });
        }
    };
    console.log(cartItem)
    return (
        <div className={`
            group flex flex-row w-full max-w-full bg-white dark:bg-slate-900 min-w-100
            border border-gray-100 dark:border-gray-800 rounded-xl md:rounded-2xl overflow-hidden 
            hover:shadow-lg dark:hover:shadow-slate-800/50 hover:border-brand-200 dark:hover:border-brand-900
            transition-all duration-300 relative
            ${!isAvailable ? 'opacity-70 grayscale' : ''}
        `}>
            <div className="w-28 md:w-44 shrink-0 relative bg-gray-100 dark:bg-slate-800">
                {mainImage ? (
                    <Image 
                        src={mainImage} 
                        alt={item.name} 
                        fill
                        sizes="(max-width: 768px) 112px, 176px"
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <FontAwesomeIcon icon={faImage} className="w-6 h-6 md:w-8 md:h-8" />
                    </div>
                )}
                {!isAvailable && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-center p-1">
                        <span className="text-white text-[10px] md:text-xs font-bold uppercase tracking-wider border border-white/50 px-2 py-1 rounded">
                            {t('soldOut')}
                        </span>
                    </div>
                )}
            </div>

            <div className="flex-1 p-3 md:p-4 flex flex-col justify-between min-w-0">
                <div>
                    <div className="flex justify-between items-start gap-2 mb-1">
                        <h3 className="text-sm md:text-lg font-bold text-gray-900 dark:text-white leading-tight group-hover:text-brand-600 transition-colors line-clamp-1">
                            {item.name}
                        </h3>
                        <div className="shrink-0 pt-1">
                             <SpiceIndicator level={item.spice_level} />
                        </div>
                    </div>
                    
                    <div className="mb-2">
                         <DietBadge isVeg={item.is_veg} hasEgg={item.is_contains_egg} />
                    </div>

                    <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {item.description}
                    </p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm md:text-base text-gray-900 dark:text-gray-100 font-bold">
                        ₹{price}
                    </span>

                    {isAvailable ? (
                        quantity > 0 ? (
                            <button 
                                className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                onClick={() => onUpdateCart(item, 0, cartItem?.variant ? { name: cartItem.variant } : undefined, cartItem?.addons)}
                            >
                                <Trash2 size={16} />
                                {t('remove')}
                            </button>
                        ) : (
                            <button
                                onClick={handleAddClick}
                                disabled={isLoading}
                                className="flex items-center gap-1 bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 border border-gray-200 dark:border-gray-700 hover:bg-brand-50 dark:hover:bg-slate-700 px-3 py-1.5 md:px-4 rounded-lg shadow-sm text-xs md:text-sm font-bold uppercase transition-all disabled:opacity-50"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-3 h-3 md:w-4 md:h-4 animate-spin" />
                                ) : (
                                    <>{t('add')} <Plus className="w-3 h-3 md:w-4 md:h-4" /></>
                                )}
                            </button>
                        )
                    ) : (
                        <span className="text-xs text-gray-400 font-medium cursor-not-allowed">
                            {t('unavailable')}
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
});

function Menu({restaurant_id}: { restaurant_id: string }) {
    const t = useTranslations('food.menu');
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const [isVariantModalOpen, setIsVariantModalOpen] = useState(false);
    const [selectedMenuItem, setSelectedMenuItem] = useState<any | null>(null);
    const refetchDetectRef = useRef<HTMLDivElement | null>(null);

    const queryClient = useQueryClient();
    const { cart, setCart } = useCartStore();

    const handleOpenVariantModal = (item: any) => {
        setSelectedMenuItem(item);
        setIsVariantModalOpen(true);
    };
    
    const handleCloseVariantModal = () => {
        setSelectedMenuItem(null);
        setIsVariantModalOpen(false);
    };

    const initialFilters: FilterState = {
        search: "",
        is_veg: false,
        is_contains_egg: false,
        in_stock: false,
        selected_categories: [],
        spice_levels: [],
        min_price: 0,
        max_price: 2000
    };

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

    const cartMutation = useMutation({
        mutationFn: ({ type, item, replace }: { type: 'add' | 'remove', item: any, replace?: boolean }) =>
            api.put(`/cart/food/${type}`, item, { params: replace ? { replace_cart: true } : undefined }),
        onSuccess: (data) => {
            setCart(data.data);
            queryClient.invalidateQueries({queryKey: ['get-cart', 'food']});
        },
        onError: (error: any, variables) => {
            // One cart = one restaurant: the server refuses items from a second restaurant
            // until the customer agrees to clear the current cart.
            if (error?.response?.data?.code === 'CART_RESTAURANT_MISMATCH') {
                if (window.confirm('Your cart has items from another restaurant. Clear it and add this item instead?')) {
                    cartMutation.mutate({ ...variables, replace: true });
                }
                return;
            }
            console.error('Failed to update cart:', error);
        }
    });

    const handleUpdateCart = (item: any, quantity: number, variant?: any, addons?: AddonGroup[]) => {
        const variantPrice = variant?.discount_price || variant?.price || item.min_price || 0;
        const addonsPrice = addons?.reduce((total: number, addon: AddonGroup) => total + addon.addons.reduce((sum, a) => sum + a.price, 0), 0) || 0;
       
        const payloadItem = {
            store: restaurant_id,
            item: item._id,
            variant: variant?.name,
            name: item.name,
            price: variantPrice + addonsPrice,
            preparation_time: variant.preparation_time,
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

    const [filters, setFilters] = useState<FilterState>(initialFilters);
    const isFilterActive = filters.search || filters.is_veg || filters.selected_categories.length > 0 || filters.spice_levels.length > 0;

    const {data: categories} = useQuery<Categories[]>({
        queryKey: ['menu-categories'],
        queryFn: async () => {
            const res = await api.get('/food/menu_categories/');
            return res.status === 200 ? res.data : [];
        },
        staleTime: 1000 * 60 * 10,
        gcTime: 1000 * 60 * 15,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        retry: 1,
    });

    const { 
        data, 
        isLoading, 
        isError, 
        fetchNextPage, 
        hasNextPage, 
        isFetchingNextPage 
    } = useInfiniteQuery({
        queryKey: ['restaurant-menu', restaurant_id, filters],
        queryFn: async ({ pageParam = 1 }) => {
            const res = await api.post(`/food/menu/${restaurant_id}`, {
                ...filters,
                page: pageParam,
                limit: 20
            });
            return res.data;
        },
        getNextPageParam: (lastPage, allPages) => {
            if (!lastPage?.menu_items || lastPage.menu_items.length === 0) return undefined;
            const totalLoaded = allPages.reduce((sum, page) => sum + (page.menu_items?.length || 0), 0);
            if (totalLoaded >= lastPage.count) return undefined;
            return allPages.length + 1;
        },
        initialPageParam: 1
    })

    const menu = useMemo(() => {
        return data?.pages?.flatMap(page => page.menu_items || []) || [];
    }, [data]);

    const groupedMenu = useMemo(() => {
        if (!menu || !categories) return [];
    
        const categoryMap = new Map(categories.map(c => [c._id, c.name]));
        
        const sections: Record<string, any[]> = {};
    
        menu.forEach((item: any) => {
            const categoryId = item.category?.id;
            const categoryName = categoryId ? categoryMap.get(categoryId) : 'Other';
    
            if (!categoryName) {
                if (!sections['Other']) {
                    sections['Other'] = [];
                }
                sections['Other'].push(item);
                return;
            }
    
            if (!sections[categoryName]) {
                sections[categoryName] = [];
            }
            sections[categoryName].push(item);
        });
    
        return Object.entries(sections).map(([name, items]) => ({
            _id: categories?.find(c => c.name === name)?._id || name, 
            name,
            items
        }));
    }, [menu, categories]);

    // Intersection Observer for infinite scroll
    useEffect(() => {
        if (!refetchDetectRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            },
            { threshold: 0.1 }
        );

        observer.observe(refetchDetectRef.current);

        return () => observer.disconnect();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    useEffect(() => {
        document.body.style.overflow = isMobileFilterOpen || isVariantModalOpen ? 'hidden' : 'unset';
        return () => { document.body.style.overflow = 'unset'; }
    }, [isMobileFilterOpen, isVariantModalOpen]);

    const handleFilterChange = (updatedFilters: Partial<FilterState>) => {
        setFilters(prev => ({ ...prev, ...updatedFilters }));
    }

    const cartItemsMap = useMemo(() => {
        return cart?.items?.reduce((acc, item) => {
            const itemId = typeof item.item === 'object' ? (item.item as any).id : item.item;
            acc[itemId] = item;
            return acc;
        }, {} as Record<string, CartItem>);
    }, [cart?.items]);

    return (
        <div className="relative w-full bg-gray-50 dark:bg-slate-950">
            <div className="container mx-auto px-0 md:px-3 lg:px-8 py-4 md:py-8 w-full">
                
                <div className="md:hidden flex justify-end px-4 mb-4">
                    <button 
                        onClick={() => setIsMobileFilterOpen(true)}
                        className="flex items-center gap-2 bg-slate-900 text-white dark:bg-brand-600 px-4 py-2.5 rounded-full shadow-lg text-sm font-bold"
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                        {t('filtersButton')}
                        {isFilterActive && (
                            <span className="w-2 h-2 rounded-full bg-brand-400 dark:bg-white animate-pulse" />
                        )}
                    </button>
                </div>

                <div className="flex items-start justify-center w-full gap-5">
                    
                    {/* Sticky Sidebar (Desktop) */}
                    <aside className="hidden md:block md:w-80 lg:w-100 sticky top-24 shrink-0 overflow-y-auto custom-scrollbar">
                        <FilterContent 
                            restaurantId={restaurant_id} 
                            filters={filters} 
                            onFilterChange={handleFilterChange} 
                            categories={categories} 
                        />
                    </aside>

                    {/* Main Content Area - FIXED CLASSES HERE */}
                    <main className="flex-1 w-full min-w-0 px-4 md:px-0">
                        <div className="mb-6 flex items-end justify-between">
                            <div>
                                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                                    {t('recommendedForYou')}
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    {menu ? t('optionsCount', { count: menu.length }) : t('loadingMenu')}
                                </p>
                            </div>
                        </div>

                        {(isLoading || isCartLoading) ? (
                            <div className="grid grid-cols-1 gap-4 animate-pulse">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="flex h-32 md:h-40 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800"></div>
                                ))}
                            </div>
                        ) : isError ? (
                            <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                                <FontAwesomeIcon icon={faBan} className="w-12 h-12 mb-4 opacity-50" />
                                <p>{t('loadError')}</p>
                            </div>
                        ) : menu && menu.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800">
                                <ShoppingBag className="w-16 h-16 text-gray-200 dark:text-gray-700 mb-4" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t('noItemsFound')}</h3>
                                <p className="text-gray-500 font-medium mb-6">{t('adjustFilters')}</p>
                                <button
                                     onClick={() => setFilters(initialFilters)}
                                     className="px-6 py-2 bg-brand-600 text-white rounded-lg font-bold text-sm hover:bg-brand-700 transition-colors"
                                >
                                    {t('clearFilters')}
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-8">
                                {groupedMenu?.map((section: any) => (
                                    <div key={section._id}>
                                        <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4">{section.name}</h2>
                                        <div className="flex flex-col gap-4">
                                            {section.items?.map((item: any) => (
                                                <MenuCard 
                                                    key={item._id} 
                                                    item={item}
                                                    cartItem={cartItemsMap?.[item.id]}
                                                    onUpdateCart={handleUpdateCart}
                                                    onSelectVariant={handleOpenVariantModal}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                
                                {/* Infinite scroll trigger */}
                                <div ref={refetchDetectRef} className="h-10" />
                                
                                {/* Loading indicator for next page */}
                                {isFetchingNextPage && (
                                    <div className="flex justify-center items-center py-8">
                                        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
                                    </div>
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {/* Mobile Filter Modal */}
            {isMobileFilterOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex items-end justify-center sm:items-center">
                    <div 
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsMobileFilterOpen(false)}
                    />
                    
                    <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl p-6 h-[85vh] sm:h-auto sm:max-h-[85vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom-full duration-300">
                        <div className="flex items-center justify-between mb-6 shrink-0">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('filterMenuHeading')}</h2>
                            <button 
                                onClick={() => setIsMobileFilterOpen(false)}
                                className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                            <FilterContent 
                                restaurantId={restaurant_id} 
                                filters={filters} 
                                onFilterChange={handleFilterChange} 
                                categories={categories} 
                            />
                        </div>
                    </div>
                </div>
            )}

            {isVariantModalOpen && selectedMenuItem && (
                <VariantSelectionModal 
                    item={selectedMenuItem}
                    onClose={handleCloseVariantModal}
                    onAddToCart={handleUpdateCart}
                />
            )}
        </div>
    )
}

export default Menu;