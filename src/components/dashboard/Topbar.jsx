import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Topbar() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const displayName =
    profile?.fullName || user?.displayName || "Guest";
  const avatarUrl =
    user?.photoURL ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=10b981&color=fff`;

  return (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-white text-3xl font-bold">
          Dashboard
        </h1>
        <p className="text-slate-400">
          Welcome back, {displayName}
        </p>
      </div>

      <div className="flex items-center gap-4">
        {!user && (
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold"
          >
            Sign In
          </button>
        )}
        <img
          src={avatarUrl}
          alt={displayName}
          className="w-11 h-11 rounded-full object-cover border border-slate-700"
        />
      </div>
    </div>
  );
}