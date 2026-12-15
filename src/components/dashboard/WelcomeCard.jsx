import { useAuth } from "../../context/AuthContext";

export default function WelcomeCard() {
  const { profile, user } = useAuth();
  const name = profile?.fullName || user?.displayName || "Foodie";
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-3xl p-10 text-white">
      <h1 className="text-4xl font-bold">
        {greeting}, {name.split(" ")[0]} 👋
      </h1>

      <p className="mt-4 text-lg text-emerald-50">
        Hungry? Discover top restaurants, browse live menus, and reserve your table in seconds.
      </p>
    </div>
  );
}