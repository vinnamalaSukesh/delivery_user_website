'use client'

import { useState, useMemo } from 'react';
import { X, Plus, Minus } from 'lucide-react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLeaf, faEgg } from "@fortawesome/free-solid-svg-icons";
import { useTranslations } from 'next-intl';

const AddonDietBadge = ({ isVeg, hasEgg }: { isVeg: boolean, hasEgg:boolean }) => {
    if (hasEgg) return <span className="text-yellow-600"><FontAwesomeIcon icon={faEgg} className="w-3 h-3" /></span>;
    if (isVeg) return <span className="text-green-600"><FontAwesomeIcon icon={faLeaf} className="w-3 h-3" /></span>;
    return <span className="text-red-600"><FontAwesomeIcon icon={faLeaf} className="w-3 h-3" /></span>;
};


const VariantSelectionModal = ({ item, onClose, onAddToCart }: { item: any, onClose: () => void, onAddToCart: (item: any, quantity: number, variant: any, addons: any[]) => void }) => {
    const t = useTranslations('variantModal');
    const [selectedVariant, setSelectedVariant] = useState(item.variants[0]);
    const [selectedAddons, setSelectedAddons] = useState<Record<string, any[]>>({});
    const [quantity, setQuantity] = useState(1);

    const handleAddonChange = (addon: any, group: any) => {
        setSelectedAddons(prev => {
            const newSelection = { ...prev };
            const groupAddons = newSelection[group.name] || [];
            const addonIndex = groupAddons.findIndex(a => a.name === addon.name);

            if (addonIndex > -1) {
                // remove
                groupAddons.splice(addonIndex, 1);
            } else {
                // add
                if (groupAddons.length < group.max) {
                    groupAddons.push(addon);
                } else {
                    // Maybe show a toast message: "Max selection reached for this group"
                }
            }
            newSelection[group.name] = groupAddons;
            return newSelection;
        });
    };

    const flatSelectedAddons = useMemo(() => Object.values(selectedAddons).flat(), [selectedAddons]);

    const totalPrice = useMemo(() => {
        const variantPrice = selectedVariant?.discount_price || selectedVariant?.price;
        const addonsPrice = flatSelectedAddons.reduce((total, addon) => total + addon.price, 0);
        return (variantPrice + addonsPrice) * quantity;
    }, [selectedVariant, flatSelectedAddons, quantity]);

    const handleAddToCart = () => {
        // Validate min requirements for addon groups
        for (const group of selectedVariant?.addon_groups || []) {
            const selectionCount = selectedAddons[group.name]?.length || 0;
            if (selectionCount < group.min) {
                alert(t('minAddonRequired', { min: group.min, groupName: group.name }));
                return;
            }
        }
        const formattedAddons = Object.entries(selectedAddons).map(([name, addons]) => ({
            name,
            addons
        })).filter(group => group.addons.length > 0);

        onAddToCart(item, quantity, selectedVariant, formattedAddons);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center animate-in fade-in-0 duration-300">
            <div className="bg-white dark:bg-slate-950 rounded-xl shadow-xl w-full max-w-md m-4 flex flex-col max-h-[90vh]">
                <div className="p-4 border-b dark:border-slate-800 flex justify-between items-center shrink-0">
                    <div>
                        <h2 className="text-lg font-bold">{item.name}</h2>
                        <p className="text-sm text-gray-500">{item.description}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-4 overflow-y-auto">
                    {item.variants.length > 1 && (
                        <div className="mb-4">
                            <h3 className="font-bold mb-2 text-gray-800 dark:text-gray-200">{t('chooseAVariant')}</h3>
                            {item.variants.map((variant: any) => (
                                <label key={variant.name} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-900 cursor-pointer">
                                    <div>
                                        <input
                                            type="radio"
                                            name="variant"
                                            className="accent-brand-600"
                                            checked={selectedVariant.name === variant.name}
                                            onChange={() => setSelectedVariant(variant)}
                                        />
                                        <span className="ml-3 font-medium">{variant.name}</span>
                                    </div>
                                    <span className="font-bold">₹{variant.discount_price || variant.price}</span>
                                </label>
                            ))}
                        </div>
                    )}
                    {selectedVariant?.addon_groups?.map((group: any) => (
                        <div key={group.name} className="mb-4">
                            <div className='mb-2'>
                                <h3 className="font-bold text-gray-800 dark:text-gray-200">{group.name}</h3>
                                <p className="text-sm text-gray-500">{t('selectUpTo', { max: group.max })}</p>
                            </div>
                            {group.addons.map((addon: any) => (
                                <label key={addon.name} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-900 cursor-pointer">
                                    <div className="flex items-center">
                                        <AddonDietBadge isVeg={addon.is_veg} hasEgg={addon.is_contains_egg} />
                                        <span className="ml-3 font-medium">{addon.name}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="font-medium">+ ₹{addon.price}</span>
                                        <input
                                            type="checkbox"
                                            className="w-5 h-5 rounded accent-brand-600"
                                            checked={selectedAddons[group.name]?.some(a => a.name === addon.name)}
                                            onChange={() => handleAddonChange(addon, group)}
                                        />
                                    </div>
                                </label>
                            ))}
                        </div>
                    ))}
                </div>
                <div className="p-4 border-t dark:border-slate-800 flex justify-between items-center shrink-0 mt-auto">
                    <div className="flex items-center gap-2 font-bold">
                        <button disabled={quantity <= 1} onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-slate-900 disabled:opacity-50"><Minus size={16}/></button>
                        <span className="w-8 text-center">{quantity}</span>
                        <button onClick={() => setQuantity(q => q + 1)} className="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-slate-900"><Plus size={16}/></button>
                    </div>
                    <button onClick={handleAddToCart} className="px-6 py-3 bg-brand-600 text-white rounded-lg font-bold flex-1 ml-4">
                        <span>{t('addToCart')}</span>
                        <span className="ml-2">₹{totalPrice.toFixed(2)}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VariantSelectionModal;
