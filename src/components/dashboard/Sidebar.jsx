import {
  Home,
  UtensilsCrossed,
  CalendarDays,
  Heart,
  SlidersHorizontal,
  LogOut,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Sidebar() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  const menu = [
    {
      name: "Dashboard",
      icon: <Home size={20} />,
      path: "/customer-dashboard",
    },
    {
      name: "Restaurants",
      icon: <UtensilsCrossed size={20} />,
      path: "/restaurants",
    },
    {
      name: "Reservations",
      icon: <CalendarDays size={20} />,
      path: "/reservations",
    },
    {
      name: "Favorites",
      icon: <Heart size={20} />,
      path: "/favorites",
    },
    {
      name: "Preferences",
      icon: <SlidersHorizontal size={20} />,
      path: "/food-preferences",
    },
  ];

  return (
    <aside className="w-72 bg-slate-900 border-r border-slate-800 p-6 flex flex-col shrink-0">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="text-left"
      >
        <h1 className="text-3xl font-bold text-emerald-400">
          RestaurantHub
        </h1>
        <p className="text-slate-400 mt-2">
          Customer Portal
        </p>
      </button>

      <div className="mt-12 space-y-3">
        {menu.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-4 w-full px-5 py-4 rounded-xl transition ${
                isActive
                  ? "bg-emerald-500 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            {item.icon}
            {item.name}
          </NavLink>
        ))}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-auto flex items-center gap-3 text-red-400 hover:text-red-300 pt-6"
      >
        <LogOut size={20} />
        Logout
      </button>
    </aside>
  );
}