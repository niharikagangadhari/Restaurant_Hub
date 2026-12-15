import { useEffect, useState } from "react";
import RestaurantSidebar from "../components/restaurant/RestaurantSidebar";
import { useAuth } from "../context/AuthContext";
import {
  removeRestaurantReservation,
  subscribeRestaurantReservations,
  updateReservationStatus,
} from "../lib/restaurantReservations";

export default function RestaurantReservations() {
  const { user, authReady } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const isLoading = !authReady || (Boolean(user) && loading);

  useEffect(() => {
    if (!authReady || !user) return;
    return subscribeRestaurantReservations(user.uid, (rows) => {
      setReservations(rows);
      setLoading(false);
    });
  }, [authReady, user]);

  async function changeStatus(id, status) {
    await updateReservationStatus(id, status);
  }

  async function remove(id) {
    await removeRestaurantReservation(id);
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <RestaurantSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-4xl font-bold text-white">Reservations</h1>
        <p className="text-slate-400 mt-2">
          Approve, manage, and complete incoming table bookings in real time.
        </p>

        {isLoading ? (
          <p className="text-slate-400 mt-10">Loading reservations...</p>
        ) : reservations.length === 0 ? (
          <div className="mt-10 bg-slate-900 border border-slate-800 rounded-3xl p-8 text-slate-400">
            No table reservations received yet.
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6 mt-10">
            {reservations.map((reservation) => {
              const isTerminal =
                reservation.status === "Rejected" ||
                reservation.status === "Completed" ||
                reservation.status === "Cancelled";
              return (
                <div
                  key={reservation.id}
                  className="bg-slate-900 p-6 rounded-3xl border border-slate-700"
                >
                  <div className="flex justify-between items-start">
                    <h2 className="text-2xl text-white font-semibold">
                      {reservation.customerName}
                    </h2>
                    <span className="bg-emerald-600/20 text-emerald-300 px-3 py-1 rounded-full text-sm font-semibold">
                      {reservation.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-slate-400 text-sm">
                    <p>📞 {reservation.customerPhone}</p>
                    <p>📅 {reservation.reservationDate}</p>
                    <p>🕒 {reservation.reservationTime}</p>
                    <p>👥 {reservation.guests} Guests</p>
                    {reservation.specialRequest && (
                      <p>📝 {reservation.specialRequest}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3 mt-6">
                    {!isTerminal && (
                      <>
                        {reservation.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                changeStatus(reservation.id, "Accepted")
                              }
                              className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-xl text-white text-sm font-semibold"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                changeStatus(reservation.id, "Rejected")
                              }
                              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl text-white text-sm font-semibold"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            changeStatus(reservation.id, "Completed")
                          }
                          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-white text-sm font-semibold"
                        >
                          Complete
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => remove(reservation.id)}
                      className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-xl text-white text-sm font-semibold"
                    >
                      Delete
                    </button>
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