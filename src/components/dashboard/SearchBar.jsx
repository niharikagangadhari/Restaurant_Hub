import { useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SearchBar() {
  const [queryText, setQueryText] = useState("");
  const navigate = useNavigate();

  function handleSearch(e) {
    e.preventDefault();
    const trimmed = queryText.trim();
    navigate(trimmed ? `/restaurants?q=${encodeURIComponent(trimmed)}` : "/restaurants");
  }

  return (
    <form onSubmit={handleSearch} className="relative flex gap-3">
      <div className="relative flex-1">
        <Search
          className="absolute left-5 top-4 text-slate-500"
          size={22}
        />

        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search restaurants, cuisines, cities..."
          className="w-full bg-slate-900 border border-slate-700 rounded-2xl py-4 pl-14 pr-5 text-white outline-none focus:border-emerald-500"
        />
      </div>

      <button
        type="submit"
        className="bg-emerald-500 hover:bg-emerald-600 px-6 rounded-2xl text-white font-semibold transition"
      >
        Search
      </button>
    </form>
  );
}