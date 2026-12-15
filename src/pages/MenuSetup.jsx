import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, ArrowRight } from "lucide-react";
import RestaurantSidebar from "../components/restaurant/RestaurantSidebar";
import { useAuth } from "../context/AuthContext";
import { getMyRestaurant } from "../lib/restaurants";
import {
  addMenuItem,
  deleteMenuItem,
  getMenuItemsByRestaurant,
  toggleMenuItemAvailability,
} from "../lib/menu";

const DEFAULT_CATEGORIES = ["Starters", "Main Course", "Desserts", "Beverages"];

export default function MenuSetup() {
  const navigate = useNavigate();
  const { user, authReady } = useAuth();

  const [restaurant, setRestaurant] = useState(null);
  const [categoryNames, setCategoryNames] = useState(DEFAULT_CATEGORIES);
  const [menuItems, setMenuItems] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [dish, setDish] = useState({
    name: "",
    description: "",
    category: "Starters",
    price: "",
    prepTime: "",
    type: "Veg",
    available: true,
  });

  async function refreshMenu(restId) {
    const items = await getMenuItemsByRestaurant(restId);
    setMenuItems(items);
    const extraCats = items
      .map((i) => i.category)
      .filter((c) => c && !DEFAULT_CATEGORIES.includes(c));
    if (extraCats.length > 0) {
      setCategoryNames((prev) => Array.from(new Set([...prev, ...extraCats])));
    }
  }

  const isLoading = !authReady || (Boolean(user) && loading);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    async function init() {
      const rest = await getMyRestaurant(user.uid);
      if (!active) return;
      setRestaurant(rest);
      if (rest) {
        await refreshMenu(rest.id);
      }
      if (active) setLoading(false);
    }

    init();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  function addCategory() {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (!categoryNames.includes(trimmed)) {
      setCategoryNames((prev) => [...prev, trimmed]);
    }
    setNewCategory("");
  }

  async function addDish() {
    setErrorMsg("");
    if (!restaurant) {
      setErrorMsg("Save your restaurant profile first before adding dishes.");
      return;
    }
    if (!dish.name.trim() || !dish.price) {
      setErrorMsg("Please enter a dish name and price.");
      return;
    }

    try {
      await addMenuItem(restaurant.id, dish);
      await refreshMenu(restaurant.id);
      setDish({
        name: "",
        description: "",
        category: dish.category,
        price: "",
        prepTime: "",
        type: "Veg",
        available: true,
      });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to add dish.");
    }
  }

  async function removeDish(itemId) {
    if (!restaurant) return;
    await deleteMenuItem(restaurant.id, itemId);
    await refreshMenu(restaurant.id);
  }

  async function toggleAvailability(item) {
    if (!restaurant) return;
    await toggleMenuItemAvailability(restaurant.id, item.id, !item.available);
    await refreshMenu(restaurant.id);
  }

  const totalDishes = menuItems.length;
  const vegCount = menuItems.filter((i) => i.isVeg).length;
  const nonVegCount = totalDishes - vegCount;

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <RestaurantSidebar />

      <main className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="text-emerald-400 font-semibold">Menu Management</p>
              <h1 className="text-4xl font-bold text-white mt-1">
                Menu Setup
              </h1>
              <p className="text-slate-400 mt-2">
                Build and manage your live restaurant menu for customers.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/restaurant-dashboard")}
              className="bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-xl text-white font-semibold flex gap-2 items-center"
            >
              Dashboard <ArrowRight size={18} />
            </button>
          </div>

          {!isLoading && !restaurant && (
            <div className="mt-8 bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
              <p className="text-slate-300">
                Set up your restaurant profile first to manage your menu.
              </p>
              <button
                type="button"
                onClick={() => navigate("/restaurant-info")}
                className="mt-4 bg-emerald-500 px-6 py-3 rounded-xl text-white font-semibold"
              >
                Create Restaurant Profile
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="mt-6 bg-red-500/15 border border-red-500/40 text-red-300 rounded-xl px-4 py-3 text-sm">
              {errorMsg}
            </div>
          )}

          <div className="grid md:grid-cols-4 gap-6 mt-8">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <p className="text-slate-400">Categories</p>
              <h2 className="text-3xl text-white font-bold mt-2">
                {categoryNames.length}
              </h2>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <p className="text-slate-400">Total Dishes</p>
              <h2 className="text-3xl text-white font-bold mt-2">
                {totalDishes}
              </h2>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <p className="text-slate-400">Veg Items</p>
              <h2 className="text-3xl text-green-400 font-bold mt-2">
                {vegCount}
              </h2>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <p className="text-slate-400">Non-Veg</p>
              <h2 className="text-3xl text-red-400 font-bold mt-2">
                {nonVegCount}
              </h2>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mt-10">
            <h2 className="text-2xl text-white font-semibold mb-6">Add Dish</h2>

            <div className="grid md:grid-cols-2 gap-5">
              <input
                placeholder="Dish Name"
                value={dish.name}
                onChange={(e) => setDish({ ...dish, name: e.target.value })}
                className="p-3.5 rounded-xl bg-slate-800 text-white outline-none"
              />

              <input
                type="number"
                placeholder="Price (₹)"
                value={dish.price}
                onChange={(e) => setDish({ ...dish, price: e.target.value })}
                className="p-3.5 rounded-xl bg-slate-800 text-white outline-none"
              />

              <textarea
                placeholder="Description"
                value={dish.description}
                onChange={(e) =>
                  setDish({ ...dish, description: e.target.value })
                }
                className="p-3.5 rounded-xl bg-slate-800 text-white md:col-span-2 outline-none"
              />

              <select
                value={dish.category}
                onChange={(e) => setDish({ ...dish, category: e.target.value })}
                className="p-3.5 rounded-xl bg-slate-800 text-white outline-none"
              >
                {categoryNames.map((cat) => (
                  <option key={cat}>{cat}</option>
                ))}
              </select>

              <input
                placeholder="Preparation Time (e.g. 15 mins)"
                value={dish.prepTime}
                onChange={(e) => setDish({ ...dish, prepTime: e.target.value })}
                className="p-3.5 rounded-xl bg-slate-800 text-white outline-none"
              />

              <select
                value={dish.type}
                onChange={(e) => setDish({ ...dish, type: e.target.value })}
                className="p-3.5 rounded-xl bg-slate-800 text-white outline-none"
              >
                <option>Veg</option>
                <option>Non Veg</option>
              </select>
            </div>

            <button
              type="button"
              onClick={addDish}
              className="mt-6 bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-xl text-white font-semibold flex gap-2 items-center"
            >
              <Plus size={18} />
              Add Dish
            </button>
          </div>

          <div className="mt-10 grid lg:grid-cols-2 gap-8">
            {categoryNames.map((catName) => {
              const items = menuItems.filter((i) => i.category === catName);
              return (
                <div
                  key={catName}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-6"
                >
                  <h2 className="text-2xl text-white font-semibold mb-4">
                    {catName}
                  </h2>

                  {items.length === 0 ? (
                    <p className="text-slate-500">No dishes added.</p>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-slate-800 rounded-xl p-4 mb-4"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-white font-semibold">
                              {item.itemName}
                            </h3>
                            {item.description && (
                              <p className="text-slate-400 text-sm">
                                {item.description}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => removeDish(item.id)}
                            aria-label="Delete dish"
                            className="text-red-400 hover:text-red-300"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                          <div className="flex gap-4 text-sm">
                            <span className="text-emerald-400 font-semibold">
                              ₹{item.price}
                            </span>
                            <span className="text-slate-300">
                              {item.isVeg ? "Veg" : "Non Veg"}
                            </span>
                            {item.prepTime && (
                              <span className="text-slate-400">
                                {item.prepTime}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleAvailability(item)}
                            className={`text-xs px-3 py-1 rounded-full font-semibold ${
                              item.available !== false
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-slate-700 text-slate-400"
                            }`}
                          >
                            {item.available !== false ? "Available" : "Unavailable"}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mt-10">
            <h2 className="text-white text-xl mb-4 font-semibold">
              Add New Category
            </h2>

            <div className="flex gap-4">
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Example: Soups"
                className="flex-1 p-3.5 rounded-xl bg-slate-800 text-white outline-none"
              />
              <button
                type="button"
                onClick={addCategory}
                className="bg-emerald-500 hover:bg-emerald-600 px-6 rounded-xl text-white font-semibold"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}