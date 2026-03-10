import { Restaurant } from "@/types/restaurant";
import Link from "next/link";

const RestaurantCard = ({ restaurant }: { restaurant: Restaurant }) => {
    return (
        <Link href={`/restaurants/${restaurant.id}`}>
            <div className="bg-white rounded-lg shadow-md p-4">
                <img src={restaurant.images[0]} alt={restaurant.name} className="w-full h-32 object-cover rounded-md mb-4" />
                <h3 className="text-lg font-bold">{restaurant.name}</h3>
                <p className="text-gray-600">{restaurant.description}</p>
                <div className="mt-2">
                    <span className="text-gray-800 font-bold">{}</span>
                </div>
            </div>
        </Link>
    )
}

export default RestaurantCard;