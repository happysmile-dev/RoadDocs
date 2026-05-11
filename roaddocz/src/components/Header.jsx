import { useLocation } from "react-router-dom";
import { Bell, ChevronDown, PlusCircle } from "lucide-react";
import { useState, useMemo } from "react";
import { useStore } from "../store/store.js";
import { daysUntil, formatDate } from "../lib/dates.js";
import AddDocumentModal from "./AddDocumentModal.jsx";

const titleFor = (path) => {
  if (path.startsWith("/dashboard")) return "Dashboard";
  if (path.startsWith("/drivers")) return "Drivers";
  if (path.startsWith("/equipment")) return "Equipment";
  if (path.startsWith("/documents")) return "Documents";
  if (path.startsWith("/safety")) return "Safety Summaries";
  if (path.startsWith("/company")) return "Company";
  if (path.startsWith("/academy")) return "Academy";
  return "Dashboard";
};

export default function Header() {
  const { pathname } = useLocation();
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const documents = useStore((s) => s.documents);

  const alerts = useMemo(
    () =>
      [...documents]
        .map((d) => ({ ...d, days: daysUntil(d.expiry) }))
        .filter((d) => d.days !== null && d.days <= 30)
        .sort((a, b) => a.days - b.days)
        .slice(0, 6),
    [documents],
  );

  return (
    <header className="bg-canvas px-6 lg:px-8 pt-6 flex items-center justify-between gap-4">
      <h1 className="text-2xl font-bold text-ink-900 tracking-tight">
        {titleFor(pathname)}
      </h1>

      <div className="flex items-center gap-4">
        <button
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 text-brand font-semibold text-sm hover:text-brand-dark"
        >
          <PlusCircle className="w-5 h-5" />
          Add Document
        </button>

        <div className="relative">
          <button
            onClick={() => setAlertsOpen((v) => !v)}
            className="flex items-center gap-2 text-ink-700 font-semibold text-sm hover:text-ink-900"
          >
            <span className="relative">
              <Bell className="w-5 h-5 text-brand" />
              {alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-accent-red border-2 border-canvas" />
              )}
            </span>
            Compliance Alerts
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {alertsOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 card p-3 z-30">
              <div className="text-sm font-semibold text-ink-900 mb-2 px-1">
                Compliance Alerts ({alerts.length})
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-ink-300/30">
                {alerts.length === 0 && (
                  <div className="text-xs text-ink-500 py-3 px-1">
                    Nothing expiring in the next 30 days.
                  </div>
                )}
                {alerts.map((a) => (
                  <div key={a.id} className="py-2 px-1">
                    <div className="text-sm font-medium text-ink-900">
                      {a.name} · {a.docType}
                    </div>
                    <div className="text-xs text-ink-500 flex justify-between">
                      <span>{formatDate(a.expiry)}</span>
                      <span
                        className={
                          a.days < 0
                            ? "text-red-600 font-semibold"
                            : a.days <= 7
                              ? "text-amber-600 font-semibold"
                              : "text-ink-500"
                        }
                      >
                        {a.days < 0 ? `${Math.abs(a.days)} days overdue` : `${a.days} days`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {addOpen && <AddDocumentModal onClose={() => setAddOpen(false)} />}
    </header>
  );
}
