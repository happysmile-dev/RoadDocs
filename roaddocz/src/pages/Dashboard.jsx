import { useMemo, useState } from "react";
import { XCircle, AlertTriangle, Search, UploadCloud } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import StatCard from "../components/StatCard.jsx";
import DocumentTable from "../components/DocumentTable.jsx";
import AddDocumentModal from "../components/AddDocumentModal.jsx";
import { useStore, addDocument } from "../store/store.js";
import { daysUntil } from "../lib/dates.js";

export default function Dashboard() {
  const documents = useStore((s) => s.documents);
  const drivers = useStore((s) => s.drivers);
  const trucks = useStore((s) => s.trucks);
  const trailers = useStore((s) => s.trailers);
  const [addOpen, setAddOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const stats = useMemo(() => {
    let expired = 0;
    let soon = 0;
    documents.forEach((d) => {
      const days = daysUntil(d.expiry);
      if (days === null) return;
      if (days < 0) expired += 1;
      else if (days <= 30) soon += 1;
    });
    return { expired, soon, review: 0 };
  }, [documents]);

  const totals = [
    { name: "Drivers", value: drivers.length, color: "#22C58A" },
    { name: "Vehicles", value: trucks.length, color: "#FF9F43" },
    { name: "Trailers", value: trailers.length, color: "#EF4F4F" },
    { name: "Documents", value: documents.length, color: "#A8E5C5" },
  ];

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) {
      const f = e.dataTransfer.files[0];
      addDocument({
        name: f.name.replace(/\.[^.]+$/, ""),
        ownerType: "Company",
        ownerId: "company",
        docType: "Other",
        description: f.name,
        expiry: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 grid grid-cols-1 gap-3">
          <StatCard label="Expired" value={stats.expired} icon={XCircle} tone="red" />
          <StatCard
            label="Expiring Soon"
            value={stats.soon}
            icon={AlertTriangle}
            tone="amber"
          />
          <StatCard label="Review" value={stats.review} icon={Search} tone="green" />
        </div>

        <div className="lg:col-span-4 card p-5">
          <div className="grid grid-cols-2 gap-3">
            <div style={{ width: "100%", height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={totals}
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {totals.map((t, i) => (
                      <Cell key={i} fill={t.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: "1px solid #d1d5db",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col justify-center">
              <div className="text-base font-semibold text-ink-900 mb-2">
                Total Numbers
              </div>
              <ul className="space-y-1.5 text-sm">
                {totals.map((t) => (
                  <li key={t.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-ink-700">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: t.color }}
                      />
                      {t.name}
                    </span>
                    <span className="font-semibold text-ink-900 underline-offset-2">
                      {t.value}
                    </span>
                  </li>
                ))}
              </ul>
              <button className="text-xs text-ink-500 mt-3 hover:text-ink-700">
                See more ↘
              </button>
            </div>
          </div>
        </div>

        <div
          className={`lg:col-span-4 card p-5 border-2 border-dashed transition ${
            dragOver
              ? "border-brand bg-brand-50/40"
              : "border-ink-300/60"
          } flex flex-col items-center justify-center text-center cursor-pointer`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => setAddOpen(true)}
        >
          <p className="text-base font-semibold text-ink-900">
            Drag and Drop Documents Here
          </p>
          <div className="my-3 w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center">
            <UploadCloud className="w-6 h-6 text-brand" />
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setAddOpen(true);
            }}
            className="btn-ghost"
          >
            Click to Select Files
          </button>
        </div>
      </div>

      <DocumentTable documents={documents} onAdd={() => setAddOpen(true)} />

      {addOpen && <AddDocumentModal onClose={() => setAddOpen(false)} />}
    </div>
  );
}
