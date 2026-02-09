'use client'

import api from "@/components/request"
import { useQuery } from "@tanstack/react-query"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faLeaf, faEgg, faFire, faImage, faBan } from "@fortawesome/free-solid-svg-icons"
import { useState } from "react"
import ProductDialog from "@/components/menu/dialog"
import { ChevronDown, Filter, X, Search } from "lucide-react"

const SpiceIndicator = ({ level }: { level: string }) => {
    if (!level || level === 'NONE') return null;
    
    const count = level === 'HIGH' ? 3 : level === 'MEDIUM' ? 2 : 1;
    const color = level === 'HIGH' ? 'text-red-600' : 'text-orange-500';
    
    return (
        <div className="flex gap-0.5" title={`Spice Level: ${level}`}>
            {Array.from({ length: count }).map((_, i) => (
                <FontAwesomeIcon key={i} icon={faFire} className={`w-3 h-3 ${color}`} />
            ))}
        </div>
    );
};

const DietBadge = ({ isVeg, hasEgg }: { isVeg: boolean, hasEgg: boolean }) => {
    if (hasEgg) {
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                <FontAwesomeIcon icon={faEgg} className="mr-1 w-3 h-3" /> Contains Egg
            </span>
        );
    }
    if (isVeg) {
        return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                <FontAwesomeIcon icon={faLeaf} className="mr-1 w-3 h-3" /> Veg
            </span>
        );
    }
    // Non-Veg fallback
    return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 border border-red-200">
            <FontAwesomeIcon icon={faLeaf} className="mr-1 w-3 h-3" /> Non-Veg
        </span>
    );
};

interface Categories{
    _id: string;
    name: string;
}

interface FilterState {
    search: string;
    is_veg: boolean;
    is_contains_egg: boolean;
    in_stock: boolean;
    selected_categories: string[];
    spice_level: string;
}

function MenuFilters({ filters, setFilters }: { filters: FilterState, setFilters: React.Dispatch<React.SetStateAction<FilterState>> }) {
    const [isFilterVisible, setIsFilterVisible] = useState(false);
    const {data: categories} = useQuery<Categories[]>({
        queryKey: ['menu-categories'],
        queryFn: async () => {
            const res = await api.get('/food/menu_categories/');
            if (res.status === 200) {
                return res.data
            }
        }
    })
    return (
        <div className="mt-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
            
            <div className="relative flex-1 min-w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input 
                type="text"
                placeholder="Search by item name..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:ring-2 focus:ring-teal-500 transition-all outline-none"
                onChange={(e) => setFilters({...filters, search: e.target.value})}
                />
            </div>

            <button 
                onClick={() => setFilters({...filters, in_stock: !filters.in_stock})}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                filters.in_stock 
                ? 'bg-teal-500 border-teal-500 text-white' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
            >
                In Stock Only
            </button>

            <button 
                onClick={() => setFilters({...filters, is_veg: !filters.is_veg})}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                filters.is_veg 
                ? 'bg-green-600 border-green-600 text-white' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
            >
                <div className={`w-2 h-2 rounded-full ${filters.is_veg ? 'bg-white' : 'bg-green-600'}`} />
                Veg Only
            </button>

            <button 
                onClick={() => setIsFilterVisible(!isFilterVisible)}
                className="px-4 py-2.5 bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-700 transition-all"
            >
                <Filter size={14} />
                More Filters
                <ChevronDown size={14} className={isFilterVisible ? "rotate-180" : ""} />
            </button>

            <button 
                onClick={() => setFilters({ search: "", is_veg: false, is_contains_egg: false, in_stock: false, selected_categories: [], spice_level: 'none' })}
                className="p-2.5 text-slate-500 hover:text-white transition-colors"
            >
                <X size={18} />
            </button>
            </div>

            {isFilterVisible && (
            <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2">
                <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Spice Intensity</label>
                <select 
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    onChange={(e) => setFilters({...filters, spice_level: e.target.value})}
                >
                    <option value="none">All Levels</option>
                    <option value="mild">Mild</option>
                    <option value="medium">Medium</option>
                    <option value="hot">Hot</option>
                </select>
                </div>
                <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Categories</label>
                <select 
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white"
                    onChange={(e) => setFilters({...filters, selected_categories: [e.target.value]})}
                >
                    {categories?.map((category: { _id: string; name: string }) => (
                    <option key={category._id} value={category._id}>{category.name}</option>
                    ))}
                </select>
                </div>
            </div>
            )}
        </div>
    )
}

const MenuCard = ({ item }: { item: any }) => {
    const mainImage = item.images && item.images.length > 0 ? item.images[0] : null;
    const [openMenuDialog, setOpenMenuDialog] = useState(false)
    
    return (
        <div className={`
            group flex flex-col w-75 bg-white dark:bg-slate-800 
            border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden 
            hover:shadow-lg transition-all duration-300
            ${!item.is_available ? 'opacity-60 grayscale' : ''}
        `}>
            <div className="relative w-full h-40 flex-shrink-0 bg-gray-100 dark:bg-slate-700">
                {mainImage ? (
                    <img 
                        src={mainImage} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <FontAwesomeIcon icon={faImage} className="w-8 h-8" />
                    </div>
                )}
                
                {!item.is_available && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            Sold Out
                        </span>
                    </div>
                )}
            </div>

            {/* Content Section */}
            <div className="p-4 flex flex-col flex-1 justify-between">
                <div>
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <button onClick={()=> setOpenMenuDialog(true)}
                             className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-brand-600 transition-colors">
                                {item.name}
                            </button>
                            <div className="flex flex-wrap gap-2 mt-1.5 mb-2">
                                <DietBadge isVeg={item.is_veg} hasEgg={item.is_contains_egg} />
                                <SpiceIndicator level={item.spice_level} />
                            </div>
                        </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {item.description}
                    </p>
                </div>
                
                {/* Footer / Action Area */}
                <div className="mt-4 flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                     {/* Note: Price is typically in variants, but showing placeholder or 'View' */}
                    <span className="text-xs text-gray-400 font-mono">
                        {/* If you had a base price, render it here, e.g. ${item.price} */}
                        Customizable
                    </span>
                    
                    <button 
                        disabled={!item.is_available}
                        className={`
                            px-4 py-1.5 rounded-lg text-sm font-medium transition-colors
                            ${!item.is_available 
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                                : 'bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-900/30 dark:text-brand-300 dark:hover:bg-brand-900/50'
                            }
                        `}
                    >
                        {item.is_available ? 'View Options' : 'Unavailable'}
                    </button>
                </div>
            </div>
            {openMenuDialog && <ProductDialog restaurant_id={item.restaurant_id} onClose={() => setOpenMenuDialog(false)} mode="edit" menu={item}/>}
        </div>
    )
}

function Menu({restaurant_id}: { restaurant_id: string }) {
    const [openMenuDialog, setOpenMenuDialog] = useState(false)

    const [filters, setFilters] = useState<FilterState>({
        search: "",
        is_veg: false,
        is_contains_egg: false,
        in_stock: false,
        selected_categories: [],
        spice_level: 'none'
    });
    
    const { data: menu, isLoading, isError } = useQuery({
        queryKey: ['restaurant-menu', restaurant_id, filters],
        queryFn: async () => {
            const res = await api.post(`/food/menu/${restaurant_id}`, filters);
            return res.data;
        }
    })

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center justify-between w-full">
                <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Full Menu</h2> 
                <button onClick={() => setOpenMenuDialog(true)} className="mb-4 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors">
                    Add New Menu Item
                </button>
            </div>
            <div className="flex flex-col items-start justify-between gap-5">
                <MenuFilters filters={filters} setFilters={setFilters} />
                <div className="flex flex-wrap items-start justify-start gap-6">
                    {menu?.map((item: any, index: number) => (
                        <MenuCard key={item._id || index} item={item} />
                    ))}
                </div>
            </div>
            
            {isLoading &&
            <div className="flex flex-wrap items-start justify-start gap-6 p-4 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-40 bg-gray-200 dark:bg-slate-800 rounded-xl"></div>
                ))}
            </div>
            }

            {isError &&
            <div className="text-center py-10 text-red-500">
                <FontAwesomeIcon icon={faBan} className="w-10 h-10 mb-2" />
                <p>Failed to load menu.</p>
             </div>
            }
            
            {menu && menu.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    <p>No menu items available at this time.</p>
                </div>
            )}
            {openMenuDialog && <ProductDialog restaurant_id={menu?.restaurant?.id} onClose={() => setOpenMenuDialog(false)} mode="add" />}
        </div>
    )
}

export default Menu;