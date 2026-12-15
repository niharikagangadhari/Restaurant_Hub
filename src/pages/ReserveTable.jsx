import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRestaurantById } from "../lib/restaurants";
import { createReservation } from "../lib/reservations";

export default function ReserveTable() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, profile, authReady } = useAuth();

  const [restaurant, setRestaurant] = useState(null);
  const [loadingRest, setLoadingRest] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [booking, setBooking] = useState({
    customerName: null,
    customerPhone: "",
    date: "",
    time: "",
    guests: 2,
    occasion: "",
    request: "",
  });

  const customerNameValue =
    booking.customerName ?? profile?.fullName ?? user?.displayName ?? "";

  useEffect(() => {
    if (!authReady) return;
    let active = true;

    async function load() {
      const rest = await getRestaurantById(id);
      if (!active) return;
      setRestaurant(rest);
      setLoadingRest(false);
    }
    load();

    return () => {
      active = false;
    };
  }, [authReady, id]);

  function handleChange(e) {
    setBooking({
      ...booking,
      [e.target.name]: e.target.value,
    });
  }

  async function handleBooking(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!user) {
      navigate("/login");
      return;
    }
    if (!restaurant) {
      setErrorMsg("Restaurant record could not be loaded.");
      return;
    }

    setSubmitting(true);
    try {
      await createReservation({
        restaurantId: restaurant.id,
        restaurantOwnerId: restaurant.ownerId,
        restaurantName: restaurant.restaurantName,
        restaurantAddress: `${restaurant.address || ""}${restaurant.city ? `, ${restaurant.city}` : ""}`,
        restaurantImage: restaurant.imageUrl || "",
        customerName: customerNameValue,
        customerPhone: booking.customerPhone,
        reservationDate: booking.date,
        reservationTime: booking.time,
        guests: Number(booking.guests),
        specialRequest:
          booking.request +
          (booking.occasion ? ` | Occasion: ${booking.occasion}` : ""),
      });
      navigate("/booking-success");
    } catch (err) {
      setErrorMsg(err?.message || "Failed to confirm reservation.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingRest) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
        Loading booking form...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-6 py-10">
      <form
        onSubmit={handleBooking}
        className="bg-slate-900 w-full max-w-2xl rounded-3xl p-10 border border-slate-800 shadow-xl"
      >
        <h1 className="text-4xl font-bold text-white text-center">
          Reserve Your Table
        </h1>

        <p className="text-slate-400 text-center mt-2">
          {restaurant ? restaurant.restaurantName : "Complete your reservation details."}
        </p>

        {errorMsg && (
          <div className="mt-6 bg-red-500/15 border border-red-500/40 text-red-300 rounded-xl px-4 py-3 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="space-y-6 mt-10">
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="text-white block">Your Name</label>
              <input
                type="text"
                name="customerName"
                value={customerNameValue}
                onChange={handleChange}
                placeholder="Full Name"
                required
                className="w-full mt-2 bg-slate-800 rounded-xl p-4 text-white outline-none"
              />
            </div>

            <div>
              <label className="text-white block">Phone Number</label>
              <input
                type="tel"
                name="customerPhone"
                value={booking.customerPhone}
                onChange={handleChange}
                placeholder="Phone Number"
                required
                className="w-full mt-2 bg-slate-800 rounded-xl p-4 text-white outline-none"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="text-white block">Reservation Date</label>
              <input
                type="date"
                name="date"
                value={booking.date}
                onChange={handleChange}
                required
                className="w-full mt-2 bg-slate-800 rounded-xl p-4 text-white outline-none"
              />
            </div>

            <div>
              <label className="text-white block">Time</label>
              <input
                type="time"
                name="time"
                value={booking.time}
                onChange={handleChange}
                required
                className="w-full mt-2 bg-slate-800 rounded-xl p-4 text-white outline-none"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="text-white block">Guests</label>
              <select
                name="guests"
                value={booking.guests}
                onChange={handleChange}
                className="w-full mt-2 bg-slate-800 rounded-xl p-4 text-white outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-white block">Occasion</label>
              <select
                name="occasion"
                value={booking.occasion}
                onChange={handleChange}
                className="w-full mt-2 bg-slate-800 rounded-xl p-4 text-white outline-none"
              >
                <option value="">Select Occasion</option>
                <option>Birthday</option>
                <option>Anniversary</option>
                <option>Business Meeting</option>
                <option>Casual Dining</option>
                <option>Family Gathering</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-white block">Special Request</label>
            <textarea
              rows="3"
              name="request"
              value={booking.request}
              onChange={handleChange}
              placeholder="Window seat, birthday cake, wheelchair access..."
              className="w-full mt-2 bg-slate-800 rounded-xl p-4 text-white outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 rounded-xl py-4 text-xl font-bold text-white transition"
          >
            {submitting ? "Confirming..." : "Confirm Reservation"}
          </button>
        </div>
      </form>
    </div>
  );
}