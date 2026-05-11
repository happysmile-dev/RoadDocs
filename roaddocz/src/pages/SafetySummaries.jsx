import { useMemo } from "react";
import { ShieldCheck, AlertTriangle, XCircle, FileDown } from "lucide-react";
import { useStore } from "../store/store.js";
import { daysUntil, formatDate } from "../lib/dates.js";

export default function SafetySummaries() {
  const documents = useStore((s) => s.documents);
  const drivers = useStore((s) => s.drivers);
  const trucks = useStore((s) => s.trucks);
  const trailers = useStore((s) => s.trailers);

  const breakdown = useMemo(() => {
    const total = documents.length;
    let expired = 0;
    let soon = 0;
    let ok = 0;
    documents.forEach((d) => {
      const days = daysUntil(d.expiry);
      if (days === null) return;
      if (days < 0) expired += 1;
      else if (days <= 30) soon += 1;
      else ok += 1;
    });
    const score = total === 0 ? 0 : Math.round((ok / total) * 100);
    return { total, expired, soon, ok, score };
  }, [documents]);

  const renewalsByMonth = useMemo(() => {
    const map = new Map();
    documents.forEach((d) => {
      const dt = new Date(d.expiry);
      if (Number.isNaN(dt.getTime())) return;
      const days = daysUntil(d.expiry);
      if (days === null || days < -30 || days > 180) return;
      const key = dt.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(d);
    });
    return Array.from(map.entries()).slice(0, 6);
  }, [documents]);

  const exportReport = () => {
    const lines = [];
    lines.push(`RoadDocZ Audit Summary — ${new Date().toLocaleDateString()}`);
    lines.push(`Score: ${breakdown.score}%`);
    lines.push("");
    lines.push(`Drivers: ${drivers.length} · Trucks: ${trucks.length} · Trailers: ${trailers.length}`);
    lines.push(
      `Documents — total ${breakdown.total}, expired ${breakdown.expired}, expiring soon ${breakdown.soon}, current ${breakdown.ok}`,
    );
    lines.push("");
    lines.push("Issues:");
    documents
      .map((d) => ({ ...d, days: daysUntil(d.expiry) }))
      .filter((d) => d.days !== null && d.days <= 30)
      .sort((a, b) => a.days - b.days)
      .forEach((d) => {
        lines.push(
          `- ${d.name} · ${d.docType} · ${formatDate(d.expiry)} · ${
            d.days < 0 ? `${Math.abs(d.days)} days overdue` : `${d.days} days`
          }`,
        );
      });
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roaddocz-audit-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tone =
    breakdown.score >= 80 ? "emerald" : breakdown.score >= 50 ? "amber" : "red";
  const toneClasses = {
    emerald: "from-emerald-500 to-emerald-700 text-emerald-50",
    amber: "from-amber-400 to-amber-600 text-amber-50",
    red: "from-red-500 to-red-700 text-red-50",
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div
          className={`card p-6 bg-gradient-to-br ${toneClasses[tone]} flex flex-col justify-between`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" />
            <span className="font-semibold tracking-wide text-sm uppercase">
              Compliance score
            </span>
          </div>
          <div>
            <div className="text-5xl font-bold mt-3">{breakdown.score}%</div>
            <div className="text-sm opacity-90 mt-1">
              {breakdown.ok} of {breakdown.total} documents in good standing
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 text-red-600">
            <XCircle className="w-5 h-5" />
            <span className="font-semibold tracking-wide text-sm uppercase">Expired</span>
          </div>
          <div className="text-4xl font-bold text-ink-900 mt-3">
            {breakdown.expired}
          </div>
          <p className="text-sm text-ink-500 mt-1">
            Documents past expiration. Renew immediately.
          </p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 text-amber-600">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-semibold tracking-wide text-sm uppercase">
              Expiring soon
            </span>
          </div>
          <div className="text-4xl font-bold text-ink-900 mt-3">{breakdown.soon}</div>
          <p className="text-sm text-ink-500 mt-1">
            Within 30 days. Schedule renewals now.
          </p>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-bold text-ink-900">Audit-ready report</h3>
            <p className="text-sm text-ink-500">
              Snapshot of fleet documents, ownership records, and upcoming renewals.
            </p>
          </div>
          <button onClick={exportReport} className="btn-primary">
            <FileDown className="w-4 h-4" /> Export summary
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {renewalsByMonth.map(([month, docs]) => (
            <div key={month} className="border border-ink-300/40 rounded-xl p-4">
              <div className="font-semibold text-ink-900">{month}</div>
              <div className="text-xs text-ink-500 mb-3">
                {docs.length} renewal{docs.length === 1 ? "" : "s"}
              </div>
              <ul className="space-y-1.5 text-sm">
                {docs.slice(0, 4).map((d) => (
                  <li key={d.id} className="flex justify-between">
                    <span className="truncate">{d.name}</span>
                    <span className="text-ink-500">{d.docType}</span>
                  </li>
                ))}
                {docs.length > 4 && (
                  <li className="text-xs text-ink-500">+ {docs.length - 4} more</li>
                )}
              </ul>
            </div>
          ))}
          {renewalsByMonth.length === 0 && (
            <div className="text-sm text-ink-500">No upcoming renewals in window.</div>
          )}
        </div>
      </div>
    </div>
  );
}
