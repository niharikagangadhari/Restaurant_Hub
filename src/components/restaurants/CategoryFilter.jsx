const categories = [
  "All",
  "Indian",
  "South Indian",
  "North Indian",
  "Chinese",
  "Cafe",
  "Fast Food",
  "Italian",
  "Buffet",
];

export default function CategoryFilter({ selected, onSelect }) {
  return (
    <div className="flex flex-wrap gap-3 mt-8">
      {categories.map((category) => {
        const active = selected === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            className={`px-5 py-2 rounded-full border transition ${
              active
                ? "bg-emerald-500 border-emerald-500 text-white"
                : "bg-slate-900 border-slate-700 text-slate-300 hover:bg-emerald-500 hover:border-emerald-500 hover:text-white"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}