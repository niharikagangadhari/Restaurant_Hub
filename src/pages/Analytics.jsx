import { useEffect, useState } from "react";
import RestaurantSidebar from "../components/restaurant/RestaurantSidebar";
import { useAuth } from "../context/AuthContext";
import { getMyRestaurant } from "../lib/restaurants";
import { getRestaurantAnalytics } from "../lib/analytics";

export default function Analytics() {
  const { user, authReady } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalReservations: 0,
    revenue: 0,
    menuCount: 0,
    staffCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    async function load() {
      const rest = await getMyRestaurant(user.uid);
      const data = await getRestaurantAnalytics(user.uid, rest?.id);
      if (active) {
        setStats(data);
        setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const isLoading = !authReady || (Boolean(user) && loading);

  const cards = [
    {
      title: "Total Orders",
      value: stats.totalOrders,
      color: "bg-blue-600",
    },
    {
      title: "Active Orders",
      value: stats.pendingOrders,
      color: "bg-yellow-600",
    },
    {
      title: "Completed Orders",
      value: stats.completedOrders,
      color: "bg-green-600",
    },
    {
      title: "Reservations",
      value: stats.totalReservations,
      color: "bg-purple-600",
    },
    {
      title: "Revenue",
      value: `₹${stats.revenue}`,
      color: "bg-emerald-600",
    },
    {
      title: "Menu Dishes & Staff",
      value: `${stats.menuCount} / ${stats.staffCount}`,
      color: "bg-slate-800",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <RestaurantSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-4xl text-white font-bold">Analytics Dashboard</h1>
        <p className="text-slate-400 mt-2">
          Live operational metrics computed from your Firestore records.
        </p>

        {isLoading ? (
          <p className="text-slate-400 mt-10">Loading analytics...</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {cards.map((card) => (
              <div
                key={card.title}
                className={`${card.color} rounded-3xl p-8`}
              >
                <h2 className="text-white/90 text-lg">{card.title}</h2>
                <p className="text-4xl text-white font-bold mt-3">
                  {card.value}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}