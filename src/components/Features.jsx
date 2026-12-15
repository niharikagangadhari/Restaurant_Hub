import {
  UtensilsCrossed,
  CalendarCheck,
  Users,
  BarChart3,
  Heart,
  Bell,
} from "lucide-react";

const features = [
  {
    icon: <UtensilsCrossed size={40} />,
    title: "Live Digital Menus",
    desc: "Browse up-to-date menus with categories, pricing, and real-time item availability.",
  },
  {
    icon: <CalendarCheck size={40} />,
    title: "Instant Table Booking",
    desc: "Reserve tables in seconds and track live confirmation updates from the restaurant.",
  },
  {
    icon: <Heart size={40} />,
    title: "Saved Favorites",
    desc: "Bookmark your go-to dining spots and customize your cuisine and dietary preferences.",
  },
  {
    icon: <BarChart3 size={40} />,
    title: "Restaurant Analytics",
    desc: "Owners monitor live orders, revenue, reservations, and table capacity in one portal.",
  },
  {
    icon: <Users size={40} />,
    title: "Staff Management",
    desc: "Organize managers, chefs, waiters, and shifts directly from your restaurant dashboard.",
  },
  {
    icon: <Bell size={40} />,
    title: "Real-Time Order Sync",
    desc: "Orders and reservation statuses update automatically across customer and owner views.",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-black text-white py-24">
      <div className="max-w-7xl mx-auto px-8">
        <h2 className="text-5xl font-bold text-center mb-16">
          Everything You Need
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group bg-gray-900 rounded-2xl p-8 hover:bg-green-500 hover:text-black transition duration-300"
            >
              <div className="mb-6 text-green-400 group-hover:text-black">
                {feature.icon}
              </div>

              <h3 className="text-2xl font-semibold mb-4">
                {feature.title}
              </h3>

              <p className="text-gray-300 group-hover:text-black">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}