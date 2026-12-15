import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Store, User, Mail, Phone } from "lucide-react";
import RestaurantSidebar from "../components/restaurant/RestaurantSidebar";
import { useAuth } from "../context/AuthContext";
import {
  getMyRestaurant,
  getPrivateContact,
  saveRestaurant,
} from "../lib/restaurants";

export default function RestaurantInfo() {
  const navigate = useNavigate();
  const { user, profile, authReady } = useAuth();

  const cuisineOptions = [
    "Indian",
    "South Indian",
    "North Indian",
    "Chinese",
    "Italian",
    "Mexican",
    "Thai",
    "Japanese",
    "Cafe",
    "Bakery",
    "Seafood",
    "Street Food",
    "Buffet",
    "Fast Food",
  ];

  const diningOptionsList = [
    "Dine-In",
    "Takeaway",
    "Delivery",
    "Outdoor Seating",
    "Buffet",
    "Private Dining",
  ];

  const amenityOptions = [
    "Parking",
    "Free Wi-Fi",
    "Air Conditioned",
    "Pet Friendly",
    "Wheelchair Accessible",
    "Reservations Required",
  ];

  const [existingId, setExistingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const [restaurant, setRestaurant] = useState({
    ownerName: "",
    ownerEmail: "",
    phone: "",
    restaurantName: "",
    description: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    cuisines: [],
    dining: [],
    openingTime: "10:00",
    closingTime: "23:00",
    averageCost: "",
    imageUrl: "",
    tableTypes: [{ type: "2 Seater", count: 8 }],
    amenities: [],
  });

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    async function loadExisting() {
      const existing = await getMyRestaurant(user.uid);
      if (!active) return;

      if (existing) {
        setExistingId(existing.id);
        const contact = await getPrivateContact(existing.id);
        if (!active) return;
        setRestaurant({
          ownerName: contact?.ownerName || profile?.fullName || user.displayName || "",
          ownerEmail: contact?.businessEmail || user.email || "",
          phone: contact?.phone || "",
          restaurantName: existing.restaurantName || "",
          description: existing.description || "",
          address: existing.address || "",
          city: existing.city || "",
          state: existing.state || "",
          pincode: existing.pincode || "",
          cuisines: existing.cuisines || [],
          dining: existing.diningOptions || [],
          openingTime: existing.openingTime || "10:00",
          closingTime: existing.closingTime || "23:00",
          averageCost: existing.averageCost ? String(existing.averageCost) : "",
          imageUrl: existing.imageUrl || "",
          tableTypes: [{ type: "Total Tables", count: existing.tables ?? 10 }],
          amenities: existing.amenities || [],
        });
      } else {
        setRestaurant((prev) => ({
          ...prev,
          ownerName: prev.ownerName || profile?.fullName || user.displayName || "",
          ownerEmail: prev.ownerEmail || user.email || "",
        }));
      }
    }

    loadExisting();
    return () => {
      active = false;
    };
  }, [authReady, user, profile]);

  const handleInput = (e) => {
    const { name, value } = e.target;
    setRestaurant((prev) => ({ ...prev, [name]: value }));
  };

  const toggleArrayItem = (field, item) => {
    setRestaurant((prev) => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter((i) => i !== item)
        : [...prev[field], item],
    }));
  };

  const addTableType = () => {
    setRestaurant((prev) => ({
      ...prev,
      tableTypes: [...prev.tableTypes, { type: "", count: 0 }],
    }));
  };

  const updateTable = (index, field, value) => {
    setRestaurant((prev) => {
      const tables = [...prev.tableTypes];
      tables[index] = { ...tables[index], [field]: value };
      return { ...prev, tableTypes: tables };
    });
  };

  const removeTable = (index) => {
    if (restaurant.tableTypes.length === 1) return;
    setRestaurant((prev) => ({
      ...prev,
      tableTypes: prev.tableTypes.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (goToMenu = true) => {
    setStatusMsg({ type: "", text: "" });
    if (!user) {
      navigate("/login");
      return;
    }
    if (!restaurant.restaurantName.trim() || !restaurant.address.trim() || !restaurant.city.trim()) {
      setStatusMsg({
        type: "error",
        text: "Please enter your restaurant name, street address, and city.",
      });
      return;
    }

    setSaving(true);
    try {
      const totalTables = restaurant.tableTypes.reduce(
        (sum, t) => sum + Math.max(0, Number(t.count || 0)),
        0
      );

      const savedId = await saveRestaurant(
        {
          restaurantName: restaurant.restaurantName,
          description: restaurant.description,
          address: restaurant.address,
          city: restaurant.city,
          state: restaurant.state,
          pincode: restaurant.pincode,
          cuisines: restaurant.cuisines,
          diningOptions: restaurant.dining,
          openingTime: restaurant.openingTime,
          closingTime: restaurant.closingTime,
          averageCost: restaurant.averageCost,
          tables: totalTables,
          amenities: restaurant.amenities,
          imageUrl: restaurant.imageUrl,
          isPublished: true,
        },
        {
          ownerName: restaurant.ownerName,
          businessEmail: restaurant.ownerEmail,
          phone: restaurant.phone,
        },
        existingId
      );

      setExistingId(savedId);
      setStatusMsg({ type: "success", text: "Restaurant profile saved to Firestore!" });

      if (goToMenu) {
        navigate("/menu-setup");
      }
    } catch (err) {
      setStatusMsg({ type: "error", text: err?.message || "Failed to save restaurant." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {existingId && <RestaurantSidebar />}

      <main className="flex-1 px-8 py-10 overflow-y-auto">
        <div className="max-w-5xl mx-auto bg-slate-900 rounded-3xl border border-slate-700 shadow-xl p-10">
          <div className="mb-8">
            <p className="text-emerald-400 font-semibold">
              {existingId ? "Restaurant Profile" : "Step 1 of 2"}
            </p>
            <h1 className="text-4xl font-bold text-white mt-2">
              Restaurant Information
            </h1>
          </div>

          {statusMsg.text && (
            <div
              className={`mb-6 px-4 py-3 rounded-xl text-sm border ${
                statusMsg.type === "error"
                  ? "bg-red-500/15 border-red-500/40 text-red-300"
                  : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <h2 className="text-2xl font-bold text-white mb-6">Owner Contact</h2>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="text-slate-300">Owner Name</label>
              <div className="flex items-center mt-2 bg-slate-800 rounded-xl px-4">
                <User size={18} className="text-slate-400" />
                <input
                  name="ownerName"
                  value={restaurant.ownerName}
                  onChange={handleInput}
                  className="bg-transparent w-full p-4 text-white outline-none"
                  placeholder="Owner Name"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300">Role</label>
              <div className="mt-2 bg-slate-800 rounded-xl p-4 text-emerald-400 font-semibold">
                Restaurant Owner
              </div>
            </div>

            <div>
              <label className="text-slate-300">Business Email</label>
              <div className="flex items-center mt-2 bg-slate-800 rounded-xl px-4">
                <Mail size={18} className="text-slate-400" />
                <input
                  name="ownerEmail"
                  value={restaurant.ownerEmail}
                  onChange={handleInput}
                  className="bg-transparent w-full p-4 text-white outline-none"
                  placeholder="Email"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300">Phone Number</label>
              <div className="flex items-center mt-2 bg-slate-800 rounded-xl px-4">
                <Phone size={18} className="text-slate-400" />
                <input
                  name="phone"
                  value={restaurant.phone}
                  onChange={handleInput}
                  className="bg-transparent w-full p-4 text-white outline-none"
                  placeholder="Phone Number"
                />
              </div>
            </div>
          </div>

          <h2 className="text-2xl text-white font-bold mt-10 mb-6">
            Restaurant Details
          </h2>

          <div className="space-y-5">
            <div>
              <label className="text-slate-300">Restaurant Name *</label>
              <div className="flex items-center mt-2 bg-slate-800 rounded-xl px-4">
                <Store className="text-slate-400" size={18} />
                <input
                  name="restaurantName"
                  value={restaurant.restaurantName}
                  onChange={handleInput}
                  className="bg-transparent p-4 text-white outline-none w-full"
                  placeholder="Restaurant Name"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300">Description</label>
              <textarea
                name="description"
                value={restaurant.description}
                onChange={handleInput}
                rows={4}
                className="w-full mt-2 rounded-xl bg-slate-800 border border-slate-700 p-4 text-white"
                placeholder="Tell customers about your restaurant..."
              />
            </div>

            <div>
              <label className="text-slate-300">Cover Image URL (optional)</label>
              <input
                name="imageUrl"
                value={restaurant.imageUrl}
                onChange={handleInput}
                placeholder="https://images.unsplash.com/..."
                className="w-full mt-2 rounded-xl bg-slate-800 border border-slate-700 p-4 text-white"
              />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mt-10 mb-6">
            Restaurant Address
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            <input
              name="address"
              value={restaurant.address}
              onChange={handleInput}
              placeholder="Street Address *"
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
            />
            <input
              name="city"
              value={restaurant.city}
              onChange={handleInput}
              placeholder="City *"
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
            />
            <input
              name="state"
              value={restaurant.state}
              onChange={handleInput}
              placeholder="State"
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
            />
            <input
              name="pincode"
              value={restaurant.pincode}
              onChange={handleInput}
              placeholder="Pincode"
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
            />
          </div>

          <h2 className="text-2xl text-white font-bold mt-10 mb-6">
            Cuisine Types
          </h2>
          <div className="flex flex-wrap gap-3">
            {cuisineOptions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleArrayItem("cuisines", item)}
                className={`px-5 py-2.5 rounded-full transition ${
                  restaurant.cuisines.includes(item)
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <h2 className="text-2xl text-white font-bold mt-10 mb-6">
            Dining Options
          </h2>
          <div className="flex flex-wrap gap-3">
            {diningOptionsList.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleArrayItem("dining", item)}
                className={`px-5 py-2.5 rounded-full transition ${
                  restaurant.dining.includes(item)
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <h2 className="text-2xl text-white font-bold mt-10 mb-6">
            Timings &amp; Pricing
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            <div>
              <label className="text-slate-300">Opening Time</label>
              <input
                type="time"
                name="openingTime"
                value={restaurant.openingTime}
                onChange={handleInput}
                className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
              />
            </div>

            <div>
              <label className="text-slate-300">Closing Time</label>
              <input
                type="time"
                name="closingTime"
                value={restaurant.closingTime}
                onChange={handleInput}
                className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
              />
            </div>

            <div>
              <label className="text-slate-300">Average Cost for Two (₹)</label>
              <input
                type="number"
                name="averageCost"
                value={restaurant.averageCost}
                onChange={handleInput}
                placeholder="800"
                className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
              />
            </div>
          </div>

          <h2 className="text-2xl text-white font-bold mt-10 mb-6">
            Table Arrangement
          </h2>
          {restaurant.tableTypes.map((table, index) => (
            <div key={index} className="grid grid-cols-12 gap-3 mb-4">
              <input
                placeholder="Table Type"
                value={table.type}
                onChange={(e) => updateTable(index, "type", e.target.value)}
                className="col-span-7 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
              />
              <input
                type="number"
                placeholder="Count"
                value={table.count}
                onChange={(e) => updateTable(index, "count", e.target.value)}
                className="col-span-3 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white"
              />
              <button
                type="button"
                onClick={() => removeTable(index)}
                className="col-span-2 bg-red-500/80 hover:bg-red-500 rounded-xl text-white"
              >
                Delete
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addTableType}
            className="bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-xl text-white font-semibold"
          >
            + Add Table Type
          </button>

          <h2 className="text-2xl text-white font-bold mt-10 mb-6">
            Amenities
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {amenityOptions.map((label) => (
              <label
                key={label}
                className="flex items-center gap-3 bg-slate-800 p-4 rounded-xl text-white cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={restaurant.amenities.includes(label)}
                  onChange={() => toggleArrayItem("amenities", label)}
                  className="accent-emerald-500"
                />
                {label}
              </label>
            ))}
          </div>

          <div className="flex flex-wrap justify-between gap-4 mt-12">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="px-8 py-4 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="px-10 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold"
            >
              {saving ? "Saving..." : "Save & Setup Menu →"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}