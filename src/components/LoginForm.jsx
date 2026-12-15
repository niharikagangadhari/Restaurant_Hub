import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";
import { Store, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getMyRestaurant } from "../lib/restaurants";

export default function LoginForm() {
  const navigate = useNavigate();
  const { signInWithGoogle } = useAuth();
  const [selectedPortal, setSelectedPortal] = useState("auto");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleGoogleLogin() {
    setErrorMsg("");
    setLoading(true);
    try {
      const preferred =
        selectedPortal === "auto" ? null : selectedPortal;
      const { user, profile } = await signInWithGoogle(preferred);

      if (profile?.accountType === "restaurant") {
        const myRestaurant = await getMyRestaurant(user.uid);
        navigate(myRestaurant ? "/restaurant-dashboard" : "/restaurant-info");
      } else {
        navigate("/customer-dashboard");
      }
    } catch (err) {
      setErrorMsg(err?.message || "Failed to sign in with Google.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-10">
      <h1 className="text-4xl font-bold text-white text-center">
        RestaurantHub
      </h1>

      <p className="text-center text-gray-400 mt-3 mb-8">
        Sign in to access your portal
      </p>

      {errorMsg && (
        <div className="mb-6 bg-red-500/15 border border-red-500/40 text-red-300 rounded-xl px-4 py-3 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="mb-6">
        <p className="text-sm text-slate-400 mb-3">Portal Mode</p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setSelectedPortal("auto")}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${
              selectedPortal === "auto"
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                : "border-slate-700 text-slate-400 hover:border-slate-500"
            }`}
          >
            Auto Detect
          </button>
          <button
            type="button"
            onClick={() => setSelectedPortal("customer")}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
              selectedPortal === "customer"
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                : "border-slate-700 text-slate-400 hover:border-slate-500"
            }`}
          >
            <User size={14} /> Customer
          </button>
          <button
            type="button"
            onClick={() => setSelectedPortal("restaurant")}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${
              selectedPortal === "restaurant"
                ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                : "border-slate-700 text-slate-400 hover:border-slate-500"
            }`}
          >
            <Store size={14} /> Owner
          </button>
        </div>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleLogin}
        className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 transition rounded-xl py-4 text-white font-semibold flex items-center justify-center gap-3"
      >
        <FaGoogle />
        {loading ? "Signing In..." : "Continue with Google"}
      </button>

      <p className="text-center text-gray-400 mt-8">
        New to RestaurantHub?{" "}
        <Link to="/signup" className="text-emerald-400 hover:underline">
          Create Account
        </Link>
      </p>
    </div>
  );
}