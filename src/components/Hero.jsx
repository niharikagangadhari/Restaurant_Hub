import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Hero() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  function handleGetStarted() {
    if (user) {
      navigate(
        profile?.accountType === "restaurant"
          ? "/restaurant-dashboard"
          : "/customer-dashboard"
      );
    } else {
      navigate("/signup");
    }
  }

  return (
    <section className="min-h-screen flex items-center justify-center bg-gradient-to-b from-black via-gray-900 to-black pt-20">
      <div className="text-center max-w-5xl px-6">
        <p className="text-green-400 font-semibold tracking-widest uppercase mb-5">
          Smart Restaurant Management &amp; Dining
        </p>

        <h1 className="text-6xl md:text-7xl font-extrabold text-white leading-tight">
          Manage Restaurants
          <br />
          &amp; Book Tables Effortlessly
        </h1>

        <p className="text-gray-400 mt-8 text-xl leading-relaxed">
          Discover curated restaurants, reserve tables in real time, browse live digital menus,
          place orders, and empower restaurant owners with operational analytics.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-5">
          <button
            type="button"
            onClick={handleGetStarted}
            className="bg-green-500 hover:bg-green-600 transition px-8 py-4 rounded-xl text-lg font-semibold text-white"
          >
            {user ? "Go to Dashboard" : "Get Started"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/restaurants")}
            className="border border-gray-600 text-white hover:border-green-500 hover:text-green-400 transition px-8 py-4 rounded-xl text-lg font-semibold"
          >
            Explore Restaurants
          </button>
        </div>
      </div>
    </section>
  );
}