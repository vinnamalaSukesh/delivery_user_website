import { MenuItem } from "../../types/menu";
import { CartItem, AddonGroup } from "../../types/cart";
import Image from "next/image";
import Link from "next/link";
import { Flame, Plus, Trash2 } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useLoginSidebar } from "../LoginSidebarContext";
import { useQuery } from "@tanstack/react-query";
import api from "../request";
import { useTranslations } from "next-intl";

interface MenuItemCardProps {
    item: MenuItem;
    cartItem?: CartItem;
    onUpdateCart?: (item: any, quantity: number, variant?: any, addons?: AddonGroup[]) => void;
    onSelectVariant?: (item: any) => void;
}

const MenuItemCard = ({ item, cartItem, onUpdateCart, onSelectVariant }: MenuItemCardProps) => {
    const t = useTranslations('menuCard');
    const { user } = useAuthStore();
    const { openLoginSidebar } = useLoginSidebar();
    
    const getSpiceIcon = (level: string) => {
        const spiceMap = {
            'none': 0,
            'mild': 1,
            'medium': 2,
            'hot': 3
        };
        const count = spiceMap[level as keyof typeof spiceMap] || 0;
        return Array(count).fill(0);
    };
    
    const quantity = cartItem?.quantity || 0;

    const getItemFullDetails = async () => {
        const response = await api.get(`/food/menu/menu/${item.id}`);
        return response.data;
    };
    
    const handleAddClick = (e: React.MouseEvent) => {
        e.preventDefault();
        if (!onSelectVariant || !onUpdateCart) return;
        
        if (!user) {
            openLoginSidebar();
            return;
        }
        getItemFullDetails().then(fullItem => {
            onSelectVariant(fullItem);
        });
    };
    
    const handleRemoveClick = (e: React.MouseEvent) => {
        e.preventDefault();
        if (!onUpdateCart) return;
        onUpdateCart(item, 0, cartItem?.variant ? { name: cartItem.variant } : undefined, cartItem?.addons);
    };
    
    return (
        <Link 
            href={`/food/${item.restaurant_id}?highlight_item=${item.id}`} 
            className="block shrink-0 w-72 md:w-80"
        >
            <div className={`
                relative border border-gray-200 dark:border-gray-700 
                rounded-xl overflow-hidden shadow-sm hover:shadow-2xl 
                transition-all duration-300 bg-white dark:bg-gray-900 
                hover:scale-[1.02] h-full
                ${!item.is_available ? 'opacity-60' : ''}
            `}>
                {/* Image Section */}
                <div className="relative h-40 w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                    {item.images && item.images.length > 0 ? (
                        <Image 
                            src={item.images[0]} 
                            alt={item.name} 
                            layout="fill" 
                            objectFit="cover" 
                            className="transition-transform duration-300 hover:scale-110"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <span className="text-gray-500 dark:text-gray-400 text-sm">{t('noImage')}</span>
                        </div>
                    )}
                    
                    {/* Veg/Non-Veg Indicator */}
                    <div className="absolute top-3 left-3">
                        <div className={`
                            w-6 h-6 flex items-center justify-center 
                            border-2 rounded-sm bg-white/90 backdrop-blur-sm
                            ${item.is_veg ? 'border-green-600' : 'border-red-600'}
                        `}>
                            <div className={`
                                w-3 h-3 rounded-full
                                ${item.is_veg ? 'bg-green-600' : 'bg-red-600'}
                            `} />
                        </div>
                    </div>

                    {/* Availability Badge */}
                    {!item.is_available && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="bg-red-600 text-white px-4 py-2 rounded-full font-semibold text-sm">
                                {t('notAvailable')}
                            </span>
                        </div>
                    )}

                    {/* Egg Indicator */}
                    {item.is_contains_egg && (
                        <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-md text-xs font-semibold">
                            {t('containsEgg')}
                        </div>
                    )}
                </div>

                {/* Content Section */}
                <div className="p-4 space-y-2">
                    {/* Name */}
                    <h3 className="text-lg font-bold text-brand-600 dark:text-brand-400 line-clamp-1">
                        {item.name}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 min-h-10">
                        {item.description || t('defaultDescription')}
                    </p>

                    {/* Spice Level */}
                    {item.spice_level && item.spice_level !== 'none' && (
                        <div className="flex items-center gap-1">
                            {getSpiceIcon(item.spice_level).map((_, idx) => (
                                <Flame 
                                    key={idx} 
                                    className="w-4 h-4 text-red-500 fill-red-500" 
                                />
                            ))}
                            <span className="text-xs text-gray-500 dark:text-gray-400 ml-1 capitalize">
                                {item.spice_level}
                            </span>
                        </div>
                    )}

                    {/* Price and Variants */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-700">
                        <div>
                            <p className="text-xl font-bold text-brand-600 dark:text-brand-400">
                                ₹{item.price}
                            </p>
                            {item.variants > 1 && (
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {t('variantsAvailable', { count: item.variants })}
                                </p>
                            )}
                        </div>
                        
                        {item.is_available && onUpdateCart && onSelectVariant && (
                            quantity > 0 ? (
                                <button 
                                    className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg font-bold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                    onClick={handleRemoveClick}
                                >
                                    <Trash2 size={16} />
                                    {t('remove')}
                                </button>
                            ) : (
                                <button
                                    className="flex items-center gap-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold text-sm transition-colors duration-200"
                                    onClick={handleAddClick}
                                >
                                    {t('add')} <Plus className="w-4 h-4" />
                                </button>
                            )
                        )}

                        {item.is_available && !onUpdateCart && (
                            <button
                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold text-sm transition-colors duration-200"
                                onClick={(e) => {
                                    e.preventDefault();
                                    // No cart functionality - just navigate
                                }}
                            >
                                {t('add')}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default MenuItemCard;
