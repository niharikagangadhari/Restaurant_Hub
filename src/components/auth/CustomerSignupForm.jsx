import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaGoogle } from "react-icons/fa";
import InputField from "./InputField";
import { useAuth } from "../../context/AuthContext";

export default function CustomerSignupForm() {
  const navigate = useNavigate();
  const { signInWithGoogle } = useAuth();

  const [fullName, setFullName] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!agree) {
      setErrorMsg("Please accept the Terms & Privacy Policy to continue.");
      return;
    }

    setLoading(true);
    try {
      await signInWithGoogle("customer", fullName || null);
      navigate("/food-preferences");
    } catch (err) {
      setErrorMsg(err?.message || "Could not create customer account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg bg-slate-900 rounded-3xl shadow-2xl p-10 border border-slate-700">
      <h1 className="text-4xl font-bold text-white text-center">
        RestaurantHub
      </h1>

      <p className="text-slate-400 text-center mt-2 mb-8">
        Create Your Customer Account
      </p>

      {errorMsg && (
        <div className="mb-5 bg-red-500/15 border border-red-500/40 text-red-300 rounded-xl px-4 py-3 text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <InputField
          label="Display Name (optional)"
          name="fullName"
          placeholder="Uses your Google name if left blank"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <label className="flex items-center gap-3 text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
            className="w-5 h-5 accent-emerald-500"
          />
          I agree to the Terms &amp; Privacy Policy
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 transition rounded-xl py-3.5 text-lg font-semibold text-white flex items-center justify-center gap-3"
        >
          <FaGoogle />
          {loading ? "Setting Up Account..." : "Continue with Google"}
        </button>

        <p className="text-center text-slate-400 mt-8">
          Already have an account?
          <span
            onClick={() => navigate("/login")}
            className="text-emerald-400 cursor-pointer ml-2 hover:underline"
          >
            Login
          </span>
        </p>
      </form>
    </div>
  );
}