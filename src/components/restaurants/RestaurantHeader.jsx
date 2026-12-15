import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function RestaurantHeader() {
  const navigate = useNavigate();

  return (
    <div className="mb-8 flex flex-wrap justify-between items-center gap-4">
      <div>
        <h1 className="text-4xl font-bold text-white">
          Restaurants
        </h1>
        <p className="text-slate-400 mt-2">
          Find the perfect place to dine.
        </p>
      </div>

      <button
        type="button"
        onClick={() => navigate("/customer-dashboard")}
        className="flex items-center gap-2 border border-slate-700 hover:border-emerald-500 px-4 py-2.5 rounded-xl text-slate-300 hover:text-white transition"
      >
        <ArrowLeft size={16} />
        Dashboard
      </button>
    </div>
  );
}