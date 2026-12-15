import { Heart, MapPin, Star, Clock, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function RestaurantCard({ restaurant, isFavorite, onToggleFavorite }) {
  const navigate = useNavigate();

  const cuisinesText = Array.isArray(restaurant.cuisines)
    ? restaurant.cuisines.join(" • ")
    : restaurant.cuisine || "Multi-Cuisine";

  const timeText =
    restaurant.openingTime && restaurant.closingTime
      ? `${restaurant.openingTime} - ${restaurant.closingTime}`
      : restaurant.time || "10:00 - 23:00";

  return (
    <div
      onClick={() => navigate(`/restaurant/${restaurant.id}`)}
      className="bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-800 cursor-pointer transition hover:-translate-y-2 hover:shadow-2xl hover:border-emerald-500"
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={
            restaurant.imageUrl ||
            restaurant.image ||
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"
          }
          alt={restaurant.restaurantName || restaurant.name}
          className="w-full h-full object-cover transition duration-500 hover:scale-110"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(restaurant);
          }}
          aria-label="Toggle favorite"
          className="absolute top-4 right-4 bg-white/85 backdrop-blur rounded-full p-2"
        >
          <Heart
            size={20}
            className={
              isFavorite ? "fill-red-500 text-red-500" : "text-slate-700"
            }
          />
        </button>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-center gap-2">
          <h2 className="text-xl font-bold text-white truncate">
            {restaurant.restaurantName || restaurant.name}
          </h2>

          <div className="flex items-center gap-1 bg-emerald-500 text-white px-2 py-1 rounded-lg text-sm shrink-0">
            <Star size={14} fill="white" />
            {restaurant.rating || 4.7}
          </div>
        </div>

        <p className="text-slate-400 mt-2 truncate">{cuisinesText}</p>

        <div className="flex items-center gap-2 mt-3 text-slate-400 text-sm">
          <MapPin size={16} />
          {restaurant.city || restaurant.location || restaurant.address}
        </div>

        <div className="flex items-center gap-2 mt-2 text-slate-300 text-sm">
          <Users size={16} />
          {restaurant.tables ?? 0} Tables Available
        </div>

        <div className="flex items-center gap-2 mt-2 text-slate-300 text-sm">
          <Clock size={16} />
          {timeText}
        </div>
      </div>
    </div>
  );
}