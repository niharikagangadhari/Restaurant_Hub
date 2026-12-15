import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import RestaurantHeader from "../components/restaurants/RestaurantHeader";
import SearchBar from "../components/restaurants/SearchBar";
import CategoryFilter from "../components/restaurants/CategoryFilter";
import RestaurantGrid from "../components/restaurants/RestaurantGrid";
import { useAuth } from "../context/AuthContext";
import {
  getPublishedRestaurants,
  seedDemoRestaurants,
} from "../lib/restaurants";
import { addFavorite, getFavorites, removeFavorite } from "../lib/favorites";

export default function Restaurants() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, authReady } = useAuth();

  const [restaurants, setRestaurants] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadAll() {
    const list = await getPublishedRestaurants();
    setRestaurants(list);
    if (user) {
      const favs = await getFavorites(user.uid);
      setFavoriteIds(new Set(favs.map((f) => f.restaurantId || f.id)));
    } else {
      setFavoriteIds(new Set());
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!authReady) return;
    let active = true;

    async function init() {
      try {
        const list = await getPublishedRestaurants();
        if (!active) return;
        setRestaurants(list);
        if (user) {
          const favs = await getFavorites(user.uid);
          if (!active) return;
          setFavoriteIds(new Set(favs.map((f) => f.restaurantId || f.id)));
        } else {
          setFavoriteIds(new Set());
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return restaurants.filter((r) => {
      const cuisines = Array.isArray(r.cuisines) ? r.cuisines : [];
      const matchesCategory =
        selectedCategory === "All" ||
        cuisines.some((c) => c.toLowerCase() === selectedCategory.toLowerCase());
      const matchesSearch =
        !q ||
        (r.restaurantName || "").toLowerCase().includes(q) ||
        (r.city || "").toLowerCase().includes(q) ||
        (r.address || "").toLowerCase().includes(q) ||
        cuisines.some((c) => c.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [restaurants, searchQuery, selectedCategory]);

  async function handleToggleFavorite(restaurant) {
    if (!user) {
      navigate("/login");
      return;
    }
    const next = new Set(favoriteIds);
    if (next.has(restaurant.id)) {
      await removeFavorite(user.uid, restaurant.id);
      next.delete(restaurant.id);
    } else {
      await addFavorite(user.uid, restaurant);
      next.add(restaurant.id);
    }
    setFavoriteIds(next);
  }

  async function handleSeedDemos() {
    if (!user) {
      navigate("/login");
      return;
    }
    setSeeding(true);
    setNotice("");
    try {
      await seedDemoRestaurants();
      await loadAll();
      setNotice("Sample restaurants added to the directory.");
    } catch (err) {
      setNotice(err?.message || "Could not add sample restaurants.");
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-10 py-8">
      <RestaurantHeader />

      <SearchBar value={searchQuery} onChange={setSearchQuery} />

      <CategoryFilter
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />

      {notice && (
        <div className="mt-6 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl text-sm">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="text-slate-400 mt-12 text-center">
          Loading restaurants...
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-12 bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center">
          <h2 className="text-2xl font-bold text-white">
            {restaurants.length === 0
              ? "No restaurants published yet"
              : "No matching restaurants found"}
          </h2>
          <p className="text-slate-400 mt-2">
            {restaurants.length === 0
              ? "Register your restaurant or load sample restaurants to start exploring."
              : "Try clearing your search filter or choosing a different cuisine."}
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            {restaurants.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDemos}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 px-6 py-3 rounded-xl text-white font-semibold"
              >
                {seeding
                  ? "Loading Samples..."
                  : user
                  ? "Load Sample Restaurants"
                  : "Sign In to Load Sample Restaurants"}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate("/signup/restaurant")}
              className="border border-slate-700 hover:border-emerald-500 px-6 py-3 rounded-xl text-white font-semibold"
            >
              Register a Restaurant
            </button>
          </div>
        </div>
      ) : (
        <RestaurantGrid
          restaurants={filtered}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
        />
      )}
    </div>
  );
}