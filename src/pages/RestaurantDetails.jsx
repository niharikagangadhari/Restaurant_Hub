import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Heart,
  MapPin,
  Star,
  Clock,
  Users,
  ShoppingBag,
  Plus,
  Minus,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRestaurantById } from "../lib/restaurants";
import { getMenuItemsByRestaurant } from "../lib/menu";
import { addFavorite, getFavorites, removeFavorite } from "../lib/favorites";
import { createOrder } from "../lib/orders";

export default function RestaurantDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, profile, authReady } = useAuth();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState({});
  const [tableNumber, setTableNumber] = useState("Takeaway");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderNotice, setOrderNotice] = useState("");

  useEffect(() => {
    if (!authReady) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [rest, menu] = await Promise.all([
          getRestaurantById(id),
          getMenuItemsByRestaurant(id),
        ]);
        if (!active) return;
        setRestaurant(rest);
        setMenuItems(menu.filter((m) => m.available !== false));

        if (user) {
          const favs = await getFavorites(user.uid);
          if (!active) return;
          setIsFavorite(favs.some((f) => (f.restaurantId || f.id) === id));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [authReady, id, user]);

  async function handleToggleFavorite() {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!restaurant) return;
    if (isFavorite) {
      await removeFavorite(user.uid, restaurant.id);
      setIsFavorite(false);
    } else {
      await addFavorite(user.uid, restaurant);
      setIsFavorite(true);
    }
  }

  function adjustQty(itemId, delta) {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[itemId] || 0) + delta);
      const next = { ...prev };
      if (nextQty === 0) delete next[itemId];
      else next[itemId] = nextQty;
      return next;
    });
  }

  const cartEntries = Object.entries(cart)
    .map(([itemId, qty]) => {
      const item = menuItems.find((m) => m.id === itemId);
      return item ? { ...item, qty } : null;
    })
    .filter(Boolean);

  const cartTotal = cartEntries.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.qty,
    0
  );

  async function handlePlaceOrder() {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!restaurant || cartEntries.length === 0) return;
    setPlacingOrder(true);
    setOrderNotice("");
    try {
      const summary = cartEntries
        .map((i) => `${i.qty}x ${i.itemName}`)
        .join(", ");
      await createOrder({
        restaurantId: restaurant.id,
        restaurantOwnerId: restaurant.ownerId,
        restaurantName: restaurant.restaurantName,
        customerName: profile?.fullName || user.displayName || "Guest",
        customerPhone: "",
        tableNumber,
        itemsSummary: summary,
        total: cartTotal,
      });
      setCart({});
      setOrderNotice("Order placed! Track it anytime from your Reservations & Orders page.");
    } catch (err) {
      setOrderNotice(err?.message || "Failed to place order.");
    } finally {
      setPlacingOrder(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
        Loading restaurant details...
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <h1 className="text-3xl font-bold">Restaurant Not Found</h1>
        <button
          type="button"
          onClick={() => navigate("/restaurants")}
          className="mt-6 bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-xl font-semibold"
        >
          Back to Restaurants
        </button>
      </div>
    );
  }

  const amenities = Array.isArray(restaurant.amenities) ? restaurant.amenities : [];
  const cuisines = Array.isArray(restaurant.cuisines)
    ? restaurant.cuisines.join(" • ")
    : "Multi-Cuisine";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative h-[380px]">
        <img
          src={
            restaurant.imageUrl ||
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"
          }
          alt={restaurant.restaurantName}
          className="w-full h-full object-cover"
        />

        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="absolute top-6 left-6 bg-black/60 hover:bg-black/80 p-3 rounded-full"
        >
          <ArrowLeft />
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-10">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h1 className="text-5xl font-bold">{restaurant.restaurantName}</h1>

            <p className="text-slate-400 mt-3 flex items-center gap-2">
              <MapPin size={18} />
              {restaurant.address}
              {restaurant.city ? `, ${restaurant.city}` : ""}
            </p>

            <p className="text-slate-400 mt-2">{cuisines}</p>
          </div>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label="Toggle favorite"
            className={`p-3 rounded-full border transition ${
              isFavorite
                ? "bg-red-500 border-red-500 text-white"
                : "bg-slate-900 border-slate-700 text-slate-300 hover:border-red-500"
            }`}
          >
            <Heart className={isFavorite ? "fill-white" : ""} />
          </button>
        </div>

        <div className="flex flex-wrap gap-8 mt-8 text-lg">
          <div className="flex items-center gap-2">
            <Star fill="gold" color="gold" />
            {restaurant.rating || 4.7}
          </div>

          <div className="flex items-center gap-2">
            <Users />
            {restaurant.tables ?? 0} Tables Available
          </div>

          <div className="flex items-center gap-2">
            <Clock />
            {restaurant.openingTime || "10:00"} - {restaurant.closingTime || "23:00"}
          </div>
        </div>

        {restaurant.description && (
          <div className="mt-10">
            <h2 className="text-3xl font-semibold mb-4">About</h2>
            <p className="text-slate-300 leading-8">{restaurant.description}</p>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-10 mt-12">
          <div className="md:col-span-2">
            <h2 className="text-3xl font-semibold mb-5">Menu</h2>

            {menuItems.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-400">
                No dishes published on the menu yet. You can still reserve a table below!
              </div>
            ) : (
              <div className="space-y-4">
                {menuItems.map((item) => {
                  const qty = cart[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex justify-between items-center gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-3 h-3 rounded-full ${
                              item.isVeg ? "bg-green-500" : "bg-red-500"
                            }`}
                          />
                          <h3 className="text-lg font-semibold text-white">
                            {item.itemName}
                          </h3>
                          <span className="text-xs text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-full">
                            {item.category}
                          </span>
                        </div>
                        {item.description && (
                          <p className="text-slate-400 text-sm mt-1">
                            {item.description}
                          </p>
                        )}
                        <p className="text-emerald-400 font-semibold mt-2">
                          ₹{item.price}
                          {item.prepTime ? ` • ${item.prepTime}` : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {qty > 0 ? (
                          <div className="flex items-center gap-3 bg-slate-800 rounded-xl px-3 py-1.5">
                            <button
                              type="button"
                              onClick={() => adjustQty(item.id, -1)}
                              className="text-slate-300 hover:text-white"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="font-semibold">{qty}</span>
                            <button
                              type="button"
                              onClick={() => adjustQty(item.id, 1)}
                              className="text-emerald-400 hover:text-emerald-300"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => adjustQty(item.id, 1)}
                            className="bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-xl text-sm font-semibold"
                          >
                            + Add
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="text-emerald-400" size={20} />
                <h2 className="text-2xl font-semibold">Your Order</h2>
              </div>

              {orderNotice && (
                <div className="mb-4 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 rounded-xl px-4 py-3 text-sm">
                  {orderNotice}
                </div>
              )}

              {cartEntries.length === 0 ? (
                <p className="text-slate-400 text-sm">
                  Add items from the menu to place an order.
                </p>
              ) : (
                <>
                  <div className="space-y-2 text-sm">
                    {cartEntries.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span className="text-slate-300">
                          {item.qty}x {item.itemName}
                        </span>
                        <span className="text-white font-semibold">
                          ₹{Number(item.price) * item.qty}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-800">
                    <label className="text-xs text-slate-400 block mb-1">
                      Table / Order Type
                    </label>
                    <input
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="Takeaway or Table #"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    />
                  </div>

                  <div className="flex justify-between items-center mt-4 font-bold text-lg">
                    <span>Total</span>
                    <span className="text-emerald-400">₹{cartTotal}</span>
                  </div>

                  <button
                    type="button"
                    disabled={placingOrder}
                    onClick={handlePlaceOrder}
                    className="w-full mt-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 py-3 rounded-xl font-semibold"
                  >
                    {placingOrder ? "Placing Order..." : "Place Order"}
                  </button>
                </>
              )}
            </div>

            {amenities.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold mb-4">Amenities</h2>
                <div className="space-y-3">
                  {amenities.map((item) => (
                    <div
                      key={item}
                      className="bg-slate-900 border border-slate-800 rounded-xl p-4"
                    >
                      ✅ {item}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => navigate(`/restaurant/${id}/reserve`)}
            className="bg-emerald-500 hover:bg-emerald-600 px-12 py-5 rounded-2xl text-xl font-bold transition"
          >
            Reserve Table
          </button>
        </div>
      </div>
    </div>
  );
}