import { useEffect, useState } from "react";
import { Heart, MapPin, Star, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import { useAuth } from "../context/AuthContext";
import { getFavorites, removeFavorite } from "../lib/favorites";

export default function Favorites() {
  const navigate = useNavigate();
  const { user, authReady } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    getFavorites(user.uid).then((rows) => {
      if (active) {
        setFavorites(rows);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const isLoading = !authReady || (Boolean(user) && loading);

  async function handleRemove(e, restaurantId) {
    e.stopPropagation();
    if (!user) return;
    await removeFavorite(user.uid, restaurantId);
    setFavorites((prev) =>
      prev.filter((f) => (f.restaurantId || f.id) !== restaurantId)
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <Sidebar />

      <main className="flex-1 px-8 py-8 overflow-y-auto">
        <h1 className="text-4xl font-bold text-white">
          My Favorites ❤️
        </h1>

        <p className="text-slate-400 mt-2">
          Restaurants you&apos;ve saved for later.
        </p>

        {!user && authReady ? (
          <div className="mt-10 bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center">
            <p className="text-slate-300">Sign in to view your saved favorites.</p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mt-4 bg-emerald-500 px-6 py-3 rounded-xl text-white font-semibold"
            >
              Sign In
            </button>
          </div>
        ) : isLoading ? (
          <p className="text-slate-400 mt-10">Loading favorites...</p>
        ) : favorites.length === 0 ? (
          <div className="mt-10 bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center">
            <p className="text-slate-400">
              No saved favorites yet. Click the heart icon on any restaurant to save it!
            </p>
            <button
              type="button"
              onClick={() => navigate("/restaurants")}
              className="mt-4 bg-emerald-500 px-6 py-3 rounded-xl text-white font-semibold"
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mt-10">
            {favorites.map((restaurant) => {
              const targetId = restaurant.restaurantId || restaurant.id;
              return (
                <div
                  key={targetId}
                  onClick={() => navigate(`/restaurant/${targetId}`)}
                  className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-lg hover:border-emerald-500 transition cursor-pointer"
                >
                  <img
                    src={
                      restaurant.imageUrl ||
                      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"
                    }
                    alt={restaurant.restaurantName}
                    className="h-56 w-full object-cover"
                  />

                  <div className="p-5">
                    <div className="flex justify-between items-center gap-2">
                      <h2 className="text-2xl font-bold text-white truncate">
                        {restaurant.restaurantName}
                      </h2>

                      <div className="flex items-center gap-2">
                        <Heart className="fill-red-500 text-red-500" size={20} />
                        <button
                          type="button"
                          onClick={(e) => handleRemove(e, targetId)}
                          aria-label="Remove favorite"
                          className="text-slate-400 hover:text-red-400"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    <p className="text-slate-400 mt-2">{restaurant.cuisine}</p>

                    <div className="flex items-center gap-2 mt-4 text-yellow-400">
                      <Star size={18} fill="gold" />
                      {restaurant.rating || 4.7}
                    </div>

                    {restaurant.city && (
                      <div className="flex items-center gap-2 mt-3 text-slate-300">
                        <MapPin size={18} />
                        {restaurant.city}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}