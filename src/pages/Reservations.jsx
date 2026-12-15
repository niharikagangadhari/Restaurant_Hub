import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Users,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/dashboard/Sidebar";
import { useAuth } from "../context/AuthContext";
import {
  cancelCustomerReservation,
  subscribeCustomerReservations,
} from "../lib/reservations";
import { getCustomerOrders } from "../lib/orders";

export default function Reservations() {
  const navigate = useNavigate();
  const { user, authReady } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const isLoading = !authReady || (Boolean(user) && loading);

  useEffect(() => {
    if (!authReady || !user) return;

    const unsubscribe = subscribeCustomerReservations(user.uid, (rows) => {
      setReservations(rows);
      setLoading(false);
    });

    getCustomerOrders(user.uid).then(setOrders).catch(console.error);

    return unsubscribe;
  }, [authReady, user]);

  async function handleCancel(id) {
    await cancelCustomerReservation(id);
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <Sidebar />

      <main className="flex-1 px-8 py-8 overflow-y-auto">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-white">
              My Reservations &amp; Orders
            </h1>
            <p className="text-slate-400 mt-2">
              Manage all your table bookings and active food orders.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/restaurants")}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 px-5 py-3 rounded-xl text-white font-semibold"
          >
            <Plus size={18} />
            Book New Reservation
          </button>
        </div>

        {!user && authReady ? (
          <div className="mt-10 bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center">
            <p className="text-slate-300">Sign in to view your reservations and orders.</p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="mt-4 bg-emerald-500 px-6 py-3 rounded-xl text-white font-semibold"
            >
              Sign In
            </button>
          </div>
        ) : isLoading ? (
          <p className="text-slate-400 mt-10">Loading reservations...</p>
        ) : (
          <>
            <div className="mt-10 space-y-6">
              {reservations.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-slate-400">
                  No reservations yet. Explore restaurants to book your first table!
                </div>
              ) : (
                reservations.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-xl md:flex"
                  >
                    <img
                      src={
                        item.restaurantImage ||
                        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"
                      }
                      alt={item.restaurantName || "Restaurant"}
                      className="md:w-80 h-64 object-cover"
                    />

                    <div className="flex-1 p-8">
                      <div className="flex justify-between items-center gap-3">
                        <h2 className="text-3xl font-bold text-white">
                          {item.restaurantName || "Restaurant"}
                        </h2>

                        <span
                          className={`px-4 py-1.5 rounded-full text-sm font-semibold ${
                            item.status === "Accepted" || item.status === "Completed"
                              ? "bg-green-500 text-white"
                              : item.status === "Rejected" || item.status === "Cancelled"
                              ? "bg-red-500/20 text-red-300"
                              : "bg-yellow-500 text-black"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="mt-6 space-y-3 text-slate-300">
                        {item.restaurantAddress && (
                          <div className="flex items-center gap-3">
                            <MapPin size={18} />
                            {item.restaurantAddress}
                          </div>
                        )}

                        <div className="flex items-center gap-3">
                          <CalendarDays size={18} />
                          {item.reservationDate}
                        </div>

                        <div className="flex items-center gap-3">
                          <Clock3 size={18} />
                          {item.reservationTime}
                        </div>

                        <div className="flex items-center gap-3">
                          <Users size={18} />
                          {item.guests} Guests
                        </div>
                      </div>

                      <div className="flex gap-4 mt-8">
                        <button
                          type="button"
                          onClick={() => navigate(`/restaurant/${item.restaurantId}`)}
                          className="bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-xl text-white font-semibold transition"
                        >
                          View Restaurant
                        </button>

                        {(item.status === "Pending" || item.status === "Accepted") && (
                          <button
                            type="button"
                            onClick={() => handleCancel(item.id)}
                            className="border border-red-500 text-red-400 hover:bg-red-500 hover:text-white px-6 py-3 rounded-xl transition"
                          >
                            Cancel Reservation
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {orders.length > 0 && (
              <div className="mt-12">
                <h2 className="text-2xl font-bold text-white mb-5 flex items-center gap-2">
                  <ShoppingBag className="text-emerald-400" />
                  My Orders
                </h2>
                <div className="grid md:grid-cols-2 gap-5">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="text-xl font-semibold text-white">
                          {order.restaurantName}
                        </h3>
                        <span className="bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-semibold">
                          {order.status}
                        </span>
                      </div>
                      {order.itemsSummary && (
                        <p className="text-slate-400 text-sm mt-2">
                          {order.itemsSummary}
                        </p>
                      )}
                      <div className="flex justify-between items-center mt-4 text-sm">
                        <span className="text-slate-400">
                          Table: {order.tableNumber || "Takeaway"}
                        </span>
                        <span className="text-emerald-400 font-bold text-lg">
                          ₹{order.total}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}