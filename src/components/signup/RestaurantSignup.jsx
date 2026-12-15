import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";
import { Store } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function RestaurantSignupForm() {
  const navigate = useNavigate();
  const { signInWithGoogle } = useAuth();
  const [ownerName, setOwnerName] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!agree) {
      setErrorMsg("Please accept the Partner Terms & Privacy Policy.");
      return;
    }

    setLoading(true);
    try {
      await signInWithGoogle("restaurant", ownerName || null);
      navigate("/restaurant-info");
    } catch (err) {
      setErrorMsg(err?.message || "Failed to register partner account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-5">
      <div className="w-full max-w-lg bg-slate-900 rounded-3xl shadow-2xl p-10 border border-slate-700">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/20 flex items-center justify-center mx-auto mb-5">
          <Store size={32} className="text-blue-400" />
        </div>

        <h1 className="text-3xl font-bold text-white text-center">
          Partner Registration
        </h1>

        <p className="text-slate-400 text-center mt-2 mb-8">
          Sign in with Google to set up your restaurant profile, menu, and staff.
        </p>

        {errorMsg && (
          <div className="mb-5 bg-red-500/15 border border-red-500/40 text-red-300 rounded-xl px-4 py-3 text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-slate-300 block mb-2">
              Owner Name (optional)
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Uses your Google display name if blank"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white outline-none focus:border-emerald-500"
            />
          </div>

          <label className="flex items-center gap-3 text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="w-5 h-5 accent-emerald-500"
            />
            I agree to the Partner Terms &amp; Privacy Policy
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 transition rounded-xl py-3.5 text-lg font-semibold text-white flex items-center justify-center gap-3"
          >
            <FaGoogle />
            {loading ? "Creating Partner Account..." : "Continue with Google"}
          </button>

          <p className="text-center text-slate-400 mt-6">
            Already registered?
            <span
              onClick={() => navigate("/login")}
              className="text-emerald-400 cursor-pointer ml-2 hover:underline"
            >
              Login
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}

export default RestaurantSignupForm;