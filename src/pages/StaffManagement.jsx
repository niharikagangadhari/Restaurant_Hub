import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserPlus,
  Trash2,
  Shield,
  Mail,
  Phone,
} from "lucide-react";
import RestaurantSidebar from "../components/restaurant/RestaurantSidebar";
import { useAuth } from "../context/AuthContext";
import { getMyRestaurant } from "../lib/restaurants";
import {
  addStaffMember,
  deleteStaffMember,
  getStaffByRestaurant,
  updateStaffMember,
} from "../lib/staff";

export default function StaffManagement() {
  const navigate = useNavigate();
  const { user, authReady } = useAuth();

  const [restaurant, setRestaurant] = useState(null);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [employee, setEmployee] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Waiter",
    shift: "Morning",
  });

  async function refreshStaff(restId) {
    const list = await getStaffByRestaurant(restId);
    setStaff(list);
  }

  const isLoading = !authReady || (Boolean(user) && loading);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    async function init() {
      const rest = await getMyRestaurant(user.uid);
      if (!active) return;
      setRestaurant(rest);
      if (rest) {
        await refreshStaff(rest.id);
      }
      if (active) setLoading(false);
    }

    init();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  function handleChange(e) {
    setEmployee({
      ...employee,
      [e.target.name]: e.target.value,
    });
  }

  async function addEmployee() {
    setErrorMsg("");
    if (!restaurant) {
      setErrorMsg("Please create your restaurant profile first.");
      return;
    }
    if (!employee.name.trim() || !employee.email.trim()) {
      setErrorMsg("Please enter employee name and email.");
      return;
    }

    try {
      await addStaffMember(restaurant.id, employee);
      await refreshStaff(restaurant.id);
      setEmployee({
        name: "",
        email: "",
        phone: "",
        role: "Waiter",
        shift: "Morning",
      });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to add employee.");
    }
  }

  async function deleteEmployee(id) {
    if (!restaurant) return;
    await deleteStaffMember(restaurant.id, id);
    await refreshStaff(restaurant.id);
  }

  async function toggleStatus(emp) {
    if (!restaurant) return;
    const nextStatus = emp.status === "Active" ? "Inactive" : "Active";
    await updateStaffMember(restaurant.id, emp.id, { status: nextStatus });
    await refreshStaff(restaurant.id);
  }

  const managers = staff.filter((s) => s.role === "Manager").length;
  const chefs = staff.filter((s) => s.role === "Chef").length;
  const waiters = staff.filter((s) => s.role === "Waiter").length;

  const permissions = {
    Manager: ["Dashboard", "Reservations", "Orders", "Analytics", "Staff View"],
    Chef: ["Kitchen Orders", "Update Order Status"],
    Waiter: ["Reservations", "Orders", "Billing"],
    Cashier: ["Billing", "Payments"],
    Cleaner: ["Cleaning Tasks"],
    Maintenance: ["Maintenance Requests"],
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <RestaurantSidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-4xl font-bold text-white">Staff Management</h1>
        <p className="text-slate-400 mt-2">
          Add and manage restaurant employees.
        </p>

        {!isLoading && !restaurant && (
          <div className="mt-8 bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
            <p className="text-slate-300">
              Create your restaurant profile first to manage staff.
            </p>
            <button
              type="button"
              onClick={() => navigate("/restaurant-info")}
              className="mt-4 bg-emerald-500 px-6 py-3 rounded-xl text-white font-semibold"
            >
              Setup Restaurant Profile
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mt-6 bg-red-500/15 border border-red-500/40 text-red-300 rounded-xl px-4 py-3 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <Users className="text-emerald-400 mb-3" />
            <p className="text-slate-400">Total Staff</p>
            <h2 className="text-3xl font-bold text-white">{staff.length}</h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <Shield className="text-blue-400 mb-3" />
            <p className="text-slate-400">Managers</p>
            <h2 className="text-3xl font-bold text-white">{managers}</h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <Users className="text-yellow-400 mb-3" />
            <p className="text-slate-400">Chefs</p>
            <h2 className="text-3xl font-bold text-white">{chefs}</h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <Users className="text-pink-400 mb-3" />
            <p className="text-slate-400">Waiters</p>
            <h2 className="text-3xl font-bold text-white">{waiters}</h2>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mt-10">
          <div className="flex items-center gap-3 mb-6">
            <UserPlus className="text-emerald-400" />
            <h2 className="text-2xl text-white font-semibold">Add Employee</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <input
              name="name"
              placeholder="Full Name"
              value={employee.name}
              onChange={handleChange}
              className="bg-slate-800 p-3.5 rounded-xl text-white outline-none"
            />

            <input
              name="email"
              type="email"
              placeholder="Email"
              value={employee.email}
              onChange={handleChange}
              className="bg-slate-800 p-3.5 rounded-xl text-white outline-none"
            />

            <input
              name="phone"
              placeholder="Phone Number"
              value={employee.phone}
              onChange={handleChange}
              className="bg-slate-800 p-3.5 rounded-xl text-white outline-none"
            />

            <select
              name="role"
              value={employee.role}
              onChange={handleChange}
              className="bg-slate-800 p-3.5 rounded-xl text-white outline-none"
            >
              <option>Manager</option>
              <option>Chef</option>
              <option>Waiter</option>
              <option>Cashier</option>
              <option>Cleaner</option>
              <option>Maintenance</option>
            </select>

            <select
              name="shift"
              value={employee.shift}
              onChange={handleChange}
              className="bg-slate-800 p-3.5 rounded-xl text-white outline-none"
            >
              <option>Morning</option>
              <option>Evening</option>
              <option>Night</option>
            </select>
          </div>

          <button
            type="button"
            onClick={addEmployee}
            className="mt-6 bg-emerald-500 hover:bg-emerald-600 px-6 py-3 rounded-xl text-white font-semibold"
          >
            Add Employee
          </button>
        </div>

        <div className="mt-10">
          <h2 className="text-2xl text-white font-semibold mb-5">
            Current Staff
          </h2>

          {staff.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-400">
              No staff members added yet.
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-5">
              {staff.map((emp) => (
                <div
                  key={emp.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl text-white font-semibold">
                        {emp.name}
                      </h3>
                      <p className="text-emerald-400">{emp.role}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleStatus(emp)}
                        className={`text-xs px-3 py-1 rounded-full font-semibold ${
                          emp.status === "Active"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {emp.status}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteEmployee(emp.id)}
                        aria-label="Delete staff"
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-slate-300 text-sm">
                    <p className="flex items-center gap-2">
                      <Mail size={16} />
                      {emp.email}
                    </p>
                    {emp.phone && (
                      <p className="flex items-center gap-2">
                        <Phone size={16} />
                        {emp.phone}
                      </p>
                    )}
                    <p>Shift: {emp.shift}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mt-10">
          <h2 className="text-2xl text-white mb-5 font-semibold">
            Role Permissions
          </h2>

          <div className="grid md:grid-cols-3 gap-5">
            {Object.keys(permissions).map((role) => (
              <div key={role} className="bg-slate-800 rounded-2xl p-5">
                <h3 className="text-emerald-400 font-semibold text-lg">
                  {role}
                </h3>
                <ul className="mt-3 text-slate-300 space-y-2 text-sm">
                  {permissions[role].map((p) => (
                    <li key={p}>✔ {p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}