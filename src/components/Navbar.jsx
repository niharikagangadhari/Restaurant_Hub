import { Link, useNavigate } from "react-router-dom";
import { Moon, Sun, LogOut } from "lucide-react";
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { darkMode, toggleTheme } = useContext(ThemeContext);
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const dashboardPath =
    profile?.accountType === "restaurant"
      ? "/restaurant-dashboard"
      : "/customer-dashboard";

  return (
    <nav className="fixed top-0 left-0 w-full z-50 backdrop-blur-md bg-black/70 border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-white">
          RestaurantHub
        </Link>

        <div className="hidden md:flex gap-8 text-gray-300">
          <Link to="/" className="hover:text-green-400 duration-300">
            Home
          </Link>

          <a href="#features" className="hover:text-green-400 duration-300">
            Features
          </a>

          <Link to="/restaurants" className="hover:text-green-400 duration-300">
            Explore
          </Link>

          {user && (
            <Link to={dashboardPath} className="hover:text-green-400 duration-300">
              Dashboard
            </Link>
          )}
        </div>

        <div className="flex gap-3 items-center">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-full bg-gray-800 hover:bg-gray-700"
          >
            {darkMode ? (
              <Sun className="text-yellow-400" size={20} />
            ) : (
              <Moon className="text-white" size={20} />
            )}
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => navigate(dashboardPath)}
                className="bg-green-500 hover:bg-green-600 transition px-5 py-2 rounded-xl font-semibold text-white"
              >
                Open Portal
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  navigate("/");
                }}
                aria-label="Sign out"
                className="text-red-400 px-3 py-2 rounded-lg hover:bg-gray-800 flex items-center gap-2"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login">
                <button className="text-white px-4 py-2 rounded-lg hover:bg-gray-800">
                  Login
                </button>
              </Link>

              <Link to="/signup">
                <button className="bg-green-500 hover:bg-green-600 transition px-5 py-2 rounded-xl font-semibold text-white">
                  Sign Up
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}