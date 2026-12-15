import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Heart, ShoppingBag, UtensilsCrossed } from "lucide-react";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import WelcomeCard from "../components/dashboard/WelcomeCard";
import SearchBar from "../components/dashboard/SearchBar";
import { useAuth } from "../context/AuthContext";
import { getCustomerReservations } from "../lib/reservations";
import { getFavorites } from "../lib/favorites";
import { getCustomerOrders } from "../lib/orders";
import { getPublishedRestaurants } from "../lib/restaurants";

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { user, profile, authReady } = useAuth();
  const [stats, setStats] = useState({
    reservations: 0,
    favorites: 0,
    orders: 0,
  });
  const [recommended, setRecommended] = useState([]);
  const [upcoming, setUpcoming] = useState([]);

  useEffect(() => {
    if (!authReady) return;
    let active = true;

    async function load() {
      const allRestaurants = await getPublishedRestaurants();
      if (!active) return;

      const favCuisines = profile?.favoriteCuisines || [];
      const sorted = [...allRestaurants].sort((a, b) => {
        const aMatch = (a.cuisines || []).some((c) => favCuisines.includes(c)) ? 1 : 0;
        const bMatch = (b.cuisines || []).some((c) => favCuisines.includes(c)) ? 1 : 0;
        return bMatch - aMatch;
      });
      setRecommended(sorted.slice(0, 3));

      if (!user) return;
      const [resList, favList, orderList] = await Promise.all([
        getCustomerReservations(user.uid),
        getFavorites(user.uid),
        getCustomerOrders(user.uid),
      ]);
      if (!active) return;

      setStats({
        reservations: resList.length,
        favorites: favList.length,
        orders: orderList.length,
      });
      setUpcoming(resList.slice(0, 3));
    }

    load();
    return () => {
      active = false;
    };
  }, [authReady, user, profile]);

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <Topbar />

        <div className="mt-8">
          <WelcomeCard />
        </div>

        <div className="mt-8">
          <SearchBar />
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <button
            type="button"
            onClick={() => navigate("/reservations")}
            className="bg-slate-900 border border-slate-800 hover:border-emerald-500 rounded-2xl p-6 text-left transition"
          >
            <CalendarDays className="text-emerald-400 mb-3" />
            <p className="text-slate-400">My Reservations</p>
            <h2 className="text-3xl font-bold text-white mt-1">
              {stats.reservations}
            </h2>
          </button>

          <button
            type="button"
            onClick={() => navigate("/favorites")}
            className="bg-slate-900 border border-slate-800 hover:border-emerald-500 rounded-2xl p-6 text-left transition"
          >
            <Heart className="text-red-400 mb-3" />
            <p className="text-slate-400">Saved Favorites</p>
            <h2 className="text-3xl font-bold text-white mt-1">
              {stats.favorites}
            </h2>
          </button>

          <button
            type="button"
            onClick={() => navigate("/reservations")}
            className="bg-slate-900 border border-slate-800 hover:border-emerald-500 rounded-2xl p-6 text-left transition"
          >
            <ShoppingBag className="text-blue-400 mb-3" />
            <p className="text-slate-400">Orders Placed</p>
            <h2 className="text-3xl font-bold text-white mt-1">
              {stats.orders}
            </h2>
          </button>
        </div>

        {/* Recommended Restaurants */}
        <div className="mt-10">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-2xl font-bold text-white">
              Recommended For You
            </h2>
            <button
              type="button"
              onClick={() => navigate("/restaurants")}
              className="text-emerald-400 hover:underline text-sm font-semibold"
            >
              View All →
            </button>
          </div>

          {recommended.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
              <UtensilsCrossed className="text-slate-500 mx-auto mb-3" size={32} />
              <p className="text-slate-300">
                No restaurants listed yet. Browse the directory to load samples or add one.
              </p>
              <button
                type="button"
                onClick={() => navigate("/restaurants")}
                className="mt-4 bg-emerald-500 hover:bg-emerald-600 px-6 py-2.5 rounded-xl text-white font-semibold"
              >
                Explore Restaurants
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {recommended.map((rest) => (
                <div
                  key={rest.id}
                  onClick={() => navigate(`/restaurant/${rest.id}`)}
                  className="bg-slate-900 border border-slate-800 hover:border-emerald-500 rounded-2xl overflow-hidden cursor-pointer transition"
                >
                  <img
                    src={rest.imageUrl || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"}
                    alt={rest.restaurantName}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-white">
                      {rest.restaurantName}
                    </h3>
                    <p className="text-slate-400 text-sm mt-1">
                      {(rest.cuisines || []).join(" • ")}
                    </p>
                    <p className="text-emerald-400 text-sm mt-2">
                      {rest.city} • {rest.tables} Tables
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Reservations */}
        {upcoming.length > 0 && (
          <div className="mt-10">
            <h2 className="text-2xl font-bold text-white mb-5">
              Recent Reservations
            </h2>
            <div className="grid md:grid-cols-3 gap-5">
              {upcoming.map((res) => (
                <div
                  key={res.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-white font-semibold">
                      {res.restaurantName}
                    </h3>
                    <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
                      {res.status}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm mt-2">
                    {res.reservationDate} at {res.reservationTime}
                  </p>
                  <p className="text-slate-400 text-sm">
                    {res.guests} Guests
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}