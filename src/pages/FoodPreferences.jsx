import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function FoodPreferences() {
  const navigate = useNavigate();
  const { user, profile, authReady, updateUserPreferences } = useAuth();

  const cuisines = [
    "Indian",
    "South Indian",
    "North Indian",
    "Chinese",
    "Italian",
    "Mexican",
    "Japanese",
    "Thai",
    "Korean",
    "Continental",
    "Fast Food",
    "Desserts",
  ];

  const diets = [
    "Vegetarian",
    "Vegan",
    "Jain",
    "Halal",
    "Eggetarian",
    "Non-Vegetarian",
  ];

  const [draftCuisine, setDraftCuisine] = useState(null);
  const [draftDiet, setDraftDiet] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const selectedCuisine = draftCuisine ?? (profile?.favoriteCuisines || []);
  const selectedDiet = draftDiet ?? (profile?.dietaryPreferences || []);

  const toggleCuisine = (item) => {
    setDraftCuisine(
      selectedCuisine.includes(item)
        ? selectedCuisine.filter((i) => i !== item)
        : [...selectedCuisine, item]
    );
  };

  const toggleDiet = (item) => {
    setDraftDiet(
      selectedDiet.includes(item)
        ? selectedDiet.filter((i) => i !== item)
        : [...selectedDiet, item]
    );
  };

  const handleContinue = async () => {
    setErrorMsg("");
    if (!authReady || !user) {
      navigate("/login");
      return;
    }
    setSaving(true);
    try {
      await updateUserPreferences(selectedCuisine, selectedDiet);
      navigate("/customer-dashboard");
    } catch (err) {
      setErrorMsg(err?.message || "Failed to save preferences.");
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    navigate("/customer-dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-5 py-10">
      <div className="bg-slate-900 w-full max-w-4xl rounded-3xl p-10 border border-slate-700 shadow-xl">
        <h1 className="text-4xl font-bold text-white text-center">
          Tell us what you love 🍽️
        </h1>

        <p className="text-slate-400 text-center mt-3">
          This helps us highlight restaurants and dishes you&apos;ll enjoy.
        </p>

        {errorMsg && (
          <div className="mt-6 bg-red-500/15 border border-red-500/40 text-red-300 rounded-xl px-4 py-3 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="mt-10">
          <h2 className="text-white text-2xl font-semibold mb-5">
            Favorite Cuisines
          </h2>

          <div className="flex flex-wrap gap-4">
            {cuisines.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleCuisine(item)}
                className={`px-5 py-3 rounded-full border transition ${
                  selectedCuisine.includes(item)
                    ? "bg-emerald-500 text-white border-emerald-500"
                    : "border-slate-600 text-slate-300 hover:border-emerald-500"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-white text-2xl font-semibold mb-5">
            Dietary Preference
          </h2>

          <div className="flex flex-wrap gap-4">
            {diets.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleDiet(item)}
                className={`px-5 py-3 rounded-full border transition ${
                  selectedDiet.includes(item)
                    ? "bg-emerald-500 text-white border-emerald-500"
                    : "border-slate-600 text-slate-300 hover:border-emerald-500"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between mt-12">
          <button
            type="button"
            onClick={handleSkip}
            className="px-8 py-3 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 transition"
          >
            Back to Dashboard
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleContinue}
            className="px-8 py-3 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-60 transition font-semibold"
          >
            {saving ? "Saving..." : "Save & Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}