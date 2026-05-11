import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Truck,
  FileText,
  ShieldCheck,
  Building2,
  GraduationCap,
  ChevronDown,
  Camera,
} from "lucide-react";
import { useStore } from "../store/store.js";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/drivers", label: "Drivers", icon: Users },
  { to: "/equipment", label: "Equipment", icon: Truck, hasChevron: true },
  { to: "/documents", label: "Documents", icon: FileText },
  { to: "/safety", label: "Safety Summaries", icon: ShieldCheck },
  { to: "/company", label: "Company", icon: Building2 },
  { to: "/academy", label: "Academy", icon: GraduationCap },
];

export default function Sidebar() {
  const user = useStore((s) => s.user);

  return (
    <aside className="w-60 shrink-0 bg-brand text-white flex flex-col">
      <div className="px-5 py-5 flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center">
          <span className="text-white font-bold">D</span>
        </div>
        <span className="font-bold text-lg tracking-tight">RoadDocZ</span>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive
                  ? "bg-white text-brand shadow-sm"
                  : "text-white/85 hover:bg-white/10"
              }`
            }
          >
            <item.icon className="w-4 h-4" />
            <span className="flex-1">{item.label}</span>
            {item.hasChevron && <ChevronDown className="w-3.5 h-3.5 opacity-70" />}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center text-sm font-semibold">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)}
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white/15 flex items-center justify-center">
              <Camera className="w-3 h-3" />
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{user.name}</div>
            <div className="text-xs text-white/70 truncate">
              {user.role} · {user.company}
            </div>
          </div>
          <ChevronDown className="w-4 h-4 opacity-70" />
        </div>
      </div>
    </aside>
  );
}
