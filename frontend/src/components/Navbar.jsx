import { NavLink } from "react-router-dom";
import { BookOpen, LayoutGrid, Receipt, PiggyBank, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutGrid },
  { to: "/expenses", label: "Expenses", icon: Receipt },
  { to: "/budgets", label: "Budgets", icon: PiggyBank },
];

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-ink-800 sticky top-0 bg-ink-950/90 backdrop-blur z-10">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BookOpen size={20} className="text-gold-400" />
          <span className="font-display font-semibold text-lg tracking-tight">Ledger</span>
        </div>

        <nav className="hidden sm:flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? "bg-ink-800 text-gold-400" : "text-muted hover:text-paper"
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-sm text-muted">{user?.name}</span>
          <button
            onClick={logout}
            className="p-2 rounded-lg text-muted hover:text-coral-400 hover:bg-ink-800 transition-colors"
            title="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="sm:hidden flex border-t border-ink-800">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${
                isActive ? "text-gold-400" : "text-muted"
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
