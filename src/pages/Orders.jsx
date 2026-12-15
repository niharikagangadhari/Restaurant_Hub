import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import RestaurantSidebar from "../components/restaurant/RestaurantSidebar";
import { useAuth } from "../context/AuthContext";
import { getMyRestaurant } from "../lib/restaurants";
import {
  createOrder,
  deleteOrder,
  subscribeRestaurantOrders,
  updateOrderStatus,
} from "../lib/orders";

export default function Orders() {
  const { user, authReady } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [newOrder, setNewOrder] = useState({
    customerName: "",
    customerPhone: "",
    tableNumber: "",
    itemsSummary: "",
    total: "",
  });

  useEffect(() => {
    if (!authReady || !user) return;
    getMyRestaurant(user.uid).then(setRestaurant).catch(console.error);
    return subscribeRestaurantOrders(user.uid, setOrders);
  }, [authReady, user]);

  async function handleCreateOrder(e) {
    e.preventDefault();
    setErrorMsg("");
    if (!restaurant) {
      setErrorMsg("Create your restaurant profile first before adding orders.");
      return;
    }
    if (!newOrder.customerName.trim() || !newOrder.total) {
      setErrorMsg("Enter customer name and order total.");
      return;
    }
    try {
      await createOrder({
        restaurantId: restaurant.id,
        restaurantOwnerId: restaurant.ownerId,
        restaurantName: restaurant.restaurantName,
        customerName: newOrder.customerName,
        customerPhone: newOrder.customerPhone,
        tableNumber: newOrder.tableNumber || "Dine-In",
        itemsSummary: newOrder.itemsSummary,
        total: Number(newOrder.total),
      });
      setNewOrder({
        customerName: "",
        customerPhone: "",
        tableNumber: "",
        itemsSummary: "",
        total: "",
      });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to add order.");
    }
  }

  async function changeStatus(order, status) {
    await updateOrderStatus(
      order.id,
      status,
      status === "Completed" ? "Paid" : order.paymentStatus
    );
  }

  async function removeOrder(id) {
    await deleteOrder(id);
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <RestaurantSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-4xl text-white font-bold">Orders</h1>

        <div className="mt-3 inline-flex items-center gap-2 bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Live Firestore Sync
        </div>

        {errorMsg && (
          <div className="mt-6 bg-red-500/15 border border-red-500/40 text-red-300 rounded-xl px-4 py-3 text-sm">
            {errorMsg}
          </div>
        )}

        <form
          onSubmit={handleCreateOrder}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 mt-8"
        >
          <h2 className="text-xl text-white font-semibold mb-4">
            New Walk-In / Table Order
          </h2>
          <div className="grid md:grid-cols-4 gap-4">
            <input
              placeholder="Customer Name"
              value={newOrder.customerName}
              onChange={(e) =>
                setNewOrder({ ...newOrder, customerName: e.target.value })
              }
              className="bg-slate-800 p-3 rounded-xl text-white outline-none"
            />
            <input
              placeholder="Phone (optional)"
              value={newOrder.customerPhone}
              onChange={(e) =>
                setNewOrder({ ...newOrder, customerPhone: e.target.value })
              }
              className="bg-slate-800 p-3 rounded-xl text-white outline-none"
            />
            <input
              placeholder="Table # (e.g. T-4)"
              value={newOrder.tableNumber}
              onChange={(e) =>
                setNewOrder({ ...newOrder, tableNumber: e.target.value })
              }
              className="bg-slate-800 p-3 rounded-xl text-white outline-none"
            />
            <input
              type="number"
              placeholder="Total (₹)"
              value={newOrder.total}
              onChange={(e) =>
                setNewOrder({ ...newOrder, total: e.target.value })
              }
              className="bg-slate-800 p-3 rounded-xl text-white outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            <input
              placeholder="Items summary (e.g. 2x Paneer Tikka, 1x Biryani)"
              value={newOrder.itemsSummary}
              onChange={(e) =>
                setNewOrder({ ...newOrder, itemsSummary: e.target.value })
              }
              className="flex-1 bg-slate-800 p-3 rounded-xl text-white outline-none"
            />
            <button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-xl text-white font-semibold flex items-center gap-2"
            >
              <Plus size={18} /> Add Order
            </button>
          </div>
        </form>

        <div className="grid md:grid-cols-2 gap-6 mt-10">
          {orders.length === 0 ? (
            <div className="text-slate-400">No orders yet.</div>
          ) : (
            orders.map((order) => {
              const isTerminal =
                order.status === "Completed" || order.status === "Cancelled";
              return (
                <div
                  key={order.id}
                  className="bg-slate-900 border border-slate-700 rounded-3xl p-6"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl text-white font-semibold">
                        {order.customerName}
                      </h2>
                      {order.customerPhone && (
                        <p className="text-slate-400 text-sm">
                          📞 {order.customerPhone}
                        </p>
                      )}
                      <p className="text-slate-400 text-sm">
                        🍽 Table: {order.tableNumber || "Takeaway"}
                      </p>
                      {order.itemsSummary && (
                        <p className="text-slate-300 text-sm mt-2">
                          {order.itemsSummary}
                        </p>
                      )}
                    </div>

                    <span className="bg-emerald-500/20 text-emerald-300 px-4 py-1.5 rounded-full text-sm font-semibold">
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-5 flex justify-between items-center">
                    <h3 className="text-3xl font-bold text-emerald-400">
                      ₹{order.total}
                    </h3>
                    <span className="text-xs text-slate-400">
                      Payment: {order.paymentStatus}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-6">
                    {!isTerminal && (
                      <>
                        <button
                          type="button"
                          onClick={() => changeStatus(order, "Preparing")}
                          className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-xl text-black font-semibold text-sm"
                        >
                          Preparing
                        </button>

                        <button
                          type="button"
                          onClick={() => changeStatus(order, "Ready")}
                          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-white font-semibold text-sm"
                        >
                          Ready
                        </button>

                        <button
                          type="button"
                          onClick={() => changeStatus(order, "Completed")}
                          className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-xl text-white font-semibold text-sm"
                        >
                          Complete
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => removeOrder(order.id)}
                      className="bg-red-500/80 hover:bg-red-500 px-4 py-2 rounded-xl text-white font-semibold text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}