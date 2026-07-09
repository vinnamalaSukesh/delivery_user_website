import React, { useState } from 'react';
import { Ban, Check, ChevronDown, ChevronUp, Flame, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

interface FilterSidebarProps {
  restaurantId: string; 
  filters: {
    is_veg: boolean;
    is_contains_egg: boolean;
    in_stock: boolean;
    selected_categories: string[];
    spice_levels: string[];
    min_price: number;
    max_price: number;
  };
  onFilterChange: (newFilters: FilterSidebarProps['filters']) => void;
  categories: { _id: string; name: string }[] | undefined;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ restaurantId, filters, onFilterChange, categories }) => {
  const t = useTranslations('food.filters');
  const queryClient = useQueryClient();
  const [isCategoryOpen, setIsCategoryOpen] = useState(true);

  const toggleSwitch = (name: keyof FilterSidebarProps['filters']) => {
    onFilterChange({ ...filters, [name]: !filters[name] });
  };

  const toggleCategory = (cat: string) => {
    const newCats = filters.selected_categories?.includes(cat)
      ? filters.selected_categories.filter((c) => c !== cat)
      : [...filters.selected_categories, cat];
    onFilterChange({ ...filters, selected_categories: newCats });
  };

  const handleApplyFilters = () => {
    queryClient.invalidateQueries({ queryKey: ['menu', restaurantId] });
  };

  const handleReset = () => {
    onFilterChange({
      is_veg: true,
      is_contains_egg: false,
      in_stock: true,
      selected_categories: [],
      spice_levels: [],
      min_price: 0,
      max_price: 2000,
    });
  };

  return (
    <div className="bg-white dark:bg-gray-900 p-6 rounded-[2.5rem] shadow-xl shadow-brand-900/5 border border-gray-100 dark:border-gray-800 sticky top-6 xl:w-96 w-full transition-all">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{t('filters')}</h2>
        <button onClick={handleReset} className="text-xs font-bold text-brand-600 uppercase hover:underline">{t('reset')}</button>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-8 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-[2rem] border border-gray-100 dark:border-gray-800">
        <div className="flex flex-col items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-tighter text-gray-500">{t('vegOnly')}</span>
          <button
            onClick={() => toggleSwitch('is_veg')}
            className={`w-10 h-5 flex items-center rounded-full transition-colors ${filters.is_veg ? 'bg-brand-600' : 'bg-gray-300 dark:bg-gray-700'}`}
          >
            <div className={`bg-white w-3 h-3 rounded-full shadow transform transition-transform ${filters.is_veg ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-2 border-x border-gray-200 dark:border-gray-700">
          <span className="text-[10px] font-black uppercase tracking-tighter text-gray-500">{t('withEgg')}</span>
          <button
            onClick={() => toggleSwitch('is_contains_egg')}
            className={`w-10 h-5 flex items-center rounded-full transition-colors ${filters.is_contains_egg ? 'bg-brand-600' : 'bg-gray-300 dark:bg-gray-700'}`}
          >
            <div className={`bg-white w-3 h-3 rounded-full shadow transform transition-transform ${filters.is_contains_egg ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-tighter text-gray-500">{t('inStock')}</span>
          <button
            onClick={() => toggleSwitch('in_stock')}
            className={`w-10 h-5 flex items-center rounded-full transition-colors ${filters.in_stock ? 'bg-brand-600' : 'bg-gray-300 dark:bg-gray-700'}`}
          >
            <div className={`bg-white w-3 h-3 rounded-full shadow transform transition-transform ${filters.in_stock ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      <div className="mb-8 border-t border-gray-100 dark:border-gray-800 pt-6">
        <button 
          onClick={() => setIsCategoryOpen(!isCategoryOpen)}
          className="flex items-center justify-between w-full mb-4 text-lg font-bold dark:text-white"
        >
          {t('categories')}
          {isCategoryOpen ? <ChevronUp size={20} className="text-brand-600"/> : <ChevronDown size={20} className="text-brand-600"/>}
        </button>
        
        {isCategoryOpen && (
          <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
            {categories?.map((cat) => (
              <label key={cat._id} className="flex items-center gap-3 cursor-pointer group py-1">
                <input
                  type="checkbox"
                  checked={filters.selected_categories?.includes(cat._id)}
                  onChange={() => toggleCategory(cat._id)}
                  className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 dark:bg-gray-800 dark:border-gray-700"
                />
                <span className={`text-xs font-bold transition-colors ${filters.selected_categories?.includes(cat._id) ? 'text-brand-600' : 'text-gray-500 dark:text-gray-400'}`}>
                  {cat.name.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="mb-8 border-t border-slate-100 dark:border-slate-800 pt-6">
        <div className="flex justify-between items-baseline mb-4">
          <label className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            {t('spiceIntensity')}
          </label>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
            {filters.spice_levels.length === 0 ? t('showingAll') : t('selectedCount', { count: filters.spice_levels.length })}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {[
            { id: 'none', label: t('spiceLevels.none'), icon: Ban },
            { id: 'mild', label: t('spiceLevels.mild'), icon: Flame },
            { id: 'medium', label: t('spiceLevels.medium'), icon: Flame },
            { id: 'hot', label: t('spiceLevels.hot'), icon: Flame },
          ].map((item) => {
            
            const isSelected = filters.spice_levels.includes(item.id);

            return (
              <button
                key={item.id}
                onClick={() => onFilterChange({ ...filters, spice_levels: isSelected ? filters.spice_levels.filter((l) => l !== item.id) : [...filters.spice_levels, item.id]})}
                className={`
                  relative flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border-2 transition-all duration-200 group
                  ${isSelected
                    ? 'bg-brand-50 dark:bg-brand-900/20 border-brand-600 text-brand-700 dark:text-brand-400 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:border-brand-200 dark:hover:border-slate-700' // Inactive State
                  }
                `}
              >
                {isSelected && (
                  <div className="absolute top-1.5 right-1.5 bg-brand-600 text-white text-[8px] p-0.5 rounded-full">
                    <Check size={8} strokeWidth={4} />
                  </div>
                )}

                <div className={`flex ${isSelected ? 'text-brand-600' : 'text-slate-300'}`}>
                  {item.id === 'none' && <Ban size={18} />}
                  {item.id === 'mild' && <Flame size={18} />}
                  {item.id === 'medium' && <div className="flex -space-x-1"><Flame size={18} /><Flame size={18} /></div>}
                  {item.id === 'hot' && <div className="flex -space-x-1"><Flame size={18} /><Flame size={18} /><Flame size={18} /></div>}
                </div>

                <span className="text-[10px] font-black uppercase tracking-wider">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-gray-100 dark:border-gray-800 pt-6 mb-8">
        <label className="block text-lg font-bold mb-4 dark:text-white">{t('priceRange')}</label>
        <div className="flex gap-3 items-center">
          <input
            type="number"
            value={filters.min_price}
            onChange={(e) => onFilterChange({ ...filters, min_price: Number(e.target.value) })}
            className="w-full p-3 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none"
            placeholder={t('minPlaceholder')}
          />
          <span className="text-gray-300">/</span>
          <input
            type="number"
            value={filters.max_price}
            onChange={(e) => onFilterChange({ ...filters, max_price: Number(e.target.value) })}
            className="w-full p-3 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none"
            placeholder={t('maxPlaceholder')}
          />
        </div>
      </div>
      
      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 gap-3">
  
        {/* <button
          onClick={closeDialog}
          className="lg:hidden flex items-center justify-center gap-2 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95"
        >
          <X size={16} />
          Close
        </button> */}

        <button
          onClick={handleApplyFilters}
          className="w-full bg-brand-600 hover:bg-brand-700 text-white py-3.5 rounded-xl font-black text-xs sm:text-sm uppercase tracking-widest transition-all transform active:scale-95 shadow-lg shadow-brand-600/20 flex items-center justify-center gap-2"
        >
          <Check size={18} className="stroke-[3px]" />
          {t('applyFilters')}
        </button>

      </div>
    </div>
  );
};

export default FilterSidebar;