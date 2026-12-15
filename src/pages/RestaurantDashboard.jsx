import { useEffect, useState } from "react";
import {
  DollarSign,
  ShoppingBag,
  CalendarCheck,
  Armchair,
  Plus,
  Users,
  ClipboardList,
  UtensilsCrossed,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import RestaurantSidebar from "../components/restaurant/RestaurantSidebar";
import { useAuth } from "../context/AuthContext";
import { getMyRestaurant } from "../lib/restaurants";
import { getRestaurantAnalytics } from "../lib/analytics";

export default function RestaurantDashboard() {
  const navigate = useNavigate();
  const { user, profile, authReady } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [analytics, setAnalytics] = useState({
    totalOrders: 0,
    totalReservations: 0,
    revenue: 0,
    recentOrders: [],
    todayReservations: [],
  });
  const [loading, setLoading] = useState(true);

  const isLoading = !authReady || (Boolean(user) && loading);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    async function load() {
      const rest = await getMyRestaurant(user.uid);
      if (!active) return;
      setRestaurant(rest);
      const stats = await getRestaurantAnalytics(user.uid, rest?.id);
      if (!active) return;
      setAnalytics(stats);
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <RestaurantSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white">
              Welcome Back, {(profile?.fullName || user?.displayName || "Owner").split(" ")[0]} 👋
            </h1>
            <p className="text-slate-400 mt-2">
              {restaurant
                ? `${restaurant.restaurantName} • Owner Dashboard`
                : "Complete your restaurant profile to start receiving bookings"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/restaurant-info")}
            className="bg-emerald-500 hover:bg-emerald-600 px-5 py-3 rounded-xl text-white font-semibold"
          >
            {restaurant ? "Edit Restaurant Profile" : "Setup Restaurant Profile"}
          </button>
        </div>

        {!user && authReady ? (
          <div className="mt-10 bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
            <p className="text-slate-300">Please sign in as a Restaurant Owner to manage your business.</p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mt-4 bg-emerald-500 px-6 py-3 rounded-xl text-white font-semibold"
            >
              Sign In
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <DollarSign className="text-emerald-400 mb-4" />
                <p className="text-slate-400">Total Revenue</p>
                <h2 className="text-3xl font-bold text-white mt-2">
                  ₹{analytics.revenue}
                </h2>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <ShoppingBag className="text-emerald-400 mb-4" />
                <p className="text-slate-400">Orders</p>
                <h2 className="text-3xl font-bold text-white mt-2">
                  {analytics.totalOrders}
                </h2>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <CalendarCheck className="text-emerald-400 mb-4" />
                <p className="text-slate-400">Reservations</p>
                <h2 className="text-3xl font-bold text-white mt-2">
                  {analytics.totalReservations}
                </h2>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <Armchair className="text-emerald-400 mb-4" />
                <p className="text-slate-400">Configured Tables</p>
                <h2 className="text-3xl font-bold text-white mt-2">
                  {restaurant?.tables ?? 0}
                </h2>
              </div>
            </div>

            <div className="mt-10">
              <h2 className="text-2xl font-bold text-white mb-5">
                Quick Actions
              </h2>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <button
                  type="button"
                  onClick={() => navigate("/menu-setup")}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:bg-slate-800 transition text-left"
                >
                  <UtensilsCrossed className="text-emerald-400 mb-3" />
                  <p className="text-white font-semibold">Manage Menu</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/staff-management")}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:bg-slate-800 transition text-left"
                >
                  <Users className="text-emerald-400 mb-3" />
                  <p className="text-white font-semibold">Manage Staff</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/restaurant-orders")}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:bg-slate-800 transition text-left"
                >
                  <ClipboardList className="text-emerald-400 mb-3" />
                  <p className="text-white font-semibold">Live Orders</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/restaurant-reservations")}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:bg-slate-800 transition text-left"
                >
                  <Plus className="text-emerald-400 mb-3" />
                  <p className="text-white font-semibold">Reservations</p>
                </button>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mt-10">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-5">
                  Recent Reservations
                </h2>

                {isLoading ? (
                  <p className="text-slate-400">Loading...</p>
                ) : analytics.todayReservations.length === 0 ? (
                  <p className="text-slate-400">No reservations received yet.</p>
                ) : (
                  <div className="space-y-4">
                    {analytics.todayReservations.map((res) => (
                      <div
                        key={res.id}
                        className="bg-slate-800 rounded-xl p-4 flex justify-between items-center"
                      >
                        <div>
                          <h3 className="text-white font-medium">
                            {res.customerName}
                          </h3>
                          <p className="text-slate-400 text-sm">
                            {res.reservationDate} • {res.reservationTime} • {res.guests} Guests
                          </p>
                        </div>
                        <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">
                          {res.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-5">
                  Recent Orders
                </h2>

                {isLoading ? (
                  <p className="text-slate-400">Loading...</p>
                ) : analytics.recentOrders.length === 0 ? (
                  <p className="text-slate-400">No orders placed yet.</p>
                ) : (
                  <div className="space-y-4">
                    {analytics.recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-slate-800 rounded-xl p-4 flex justify-between items-center"
                      >
                        <div>
                          <h3 className="text-white font-medium">
                            {order.customerName} • Table {order.tableNumber || "Takeaway"}
                          </h3>
                          <p className="text-emerald-400 text-sm">
                            ₹{order.total}
                          </p>
                        </div>
                        <span className="text-xs px-3 py-1 rounded-full bg-blue-500/20 text-blue-300">
                          {order.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}