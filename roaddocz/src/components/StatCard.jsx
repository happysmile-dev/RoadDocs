import { ArrowDownRight } from "lucide-react";

export default function StatCard({ label, value, icon: Icon, tone = "red" }) {
  const tones = {
    red: { bg: "bg-red-50", icon: "bg-red-100 text-red-500" },
    amber: { bg: "bg-amber-50", icon: "bg-amber-100 text-amber-600" },
    green: { bg: "bg-emerald-50", icon: "bg-emerald-100 text-emerald-600" },
  };
  const t = tones[tone] ?? tones.red;
  return (
    <div className={`card p-4 flex items-center justify-between ${t.bg}`}>
      <div>
        <div className="text-xs text-ink-500 font-semibold tracking-wide uppercase">
          {label}
        </div>
        <div className="text-3xl font-bold text-ink-900 mt-1">{value}</div>
        <button className="text-xs text-ink-500 mt-2 inline-flex items-center gap-1 hover:text-ink-700">
          See more <ArrowDownRight className="w-3 h-3" />
        </button>
      </div>
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${t.icon}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}
