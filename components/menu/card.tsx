import { MenuDetails } from "@/types/menu";

const MenuItemCard = ({ item }: { item: MenuDetails }) => {
    return (
        <div className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-lg font-bold">{item.name}</h3>
            <p className="text-gray-600">{item.description}</p>
            <div className="mt-2">
                <span className="text-gray-800 font-bold">₹</span>
            </div>
        </div>
    )
}

export default MenuItemCard;