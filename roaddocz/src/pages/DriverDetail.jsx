import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Mail, Phone, IdCard, ShieldCheck, Plus } from "lucide-react";
import { useStore } from "../store/store.js";
import DocumentTable from "../components/DocumentTable.jsx";
import AddDocumentModal from "../components/AddDocumentModal.jsx";
import { daysUntil } from "../lib/dates.js";

export default function DriverDetail() {
  const { id } = useParams();
  const drivers = useStore((s) => s.drivers);
  const documents = useStore((s) => s.documents);
  const driver = drivers.find((d) => d.id === id);
  const [addOpen, setAddOpen] = useState(false);

  const driverDocs = useMemo(
    () => documents.filter((d) => d.ownerType === "Driver" && d.ownerId === id),
    [documents, id],
  );
  const compliance = useMemo(() => {
    if (driverDocs.length === 0) return 0;
    const issues = driverDocs.filter((d) => {
      const days = daysUntil(d.expiry);
      return days !== null && days <= 30;
    }).length;
    return Math.round(((driverDocs.length - issues) / driverDocs.length) * 100);
  }, [driverDocs]);

  if (!driver) {
    return (
      <div className="card p-8 text-center text-ink-500">
        Driver not found.{" "}
        <Link to="/drivers" className="text-brand">
          Back to drivers
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        to="/drivers"
        className="inline-flex items-center gap-1 text-sm text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to drivers
      </Link>

      <div className="card p-6 flex flex-wrap items-start gap-6 justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-brand text-white text-xl font-bold flex items-center justify-center">
            {driver.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </div>
          <div>
            <h2 className="text-xl font-bold text-ink-900">{driver.name}</h2>
            <div className="text-sm text-ink-500 flex flex-wrap gap-4 mt-1">
              <span className="inline-flex items-center gap-1">
                <Phone className="w-4 h-4" /> {driver.phone || "—"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail className="w-4 h-4" /> {driver.email || "—"}
              </span>
              <span className="inline-flex items-center gap-1">
                <IdCard className="w-4 h-4" /> CDL Class {driver.cdlClass} ·{" "}
                {driver.cdlNumber}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-center">
            <div className="text-xs text-ink-500 uppercase font-semibold">
              Compliance
            </div>
            <div
              className={`text-2xl font-bold ${
                compliance >= 80
                  ? "text-emerald-600"
                  : compliance >= 50
                    ? "text-amber-600"
                    : "text-red-600"
              }`}
            >
              {compliance}%
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-ink-500 uppercase font-semibold">Status</div>
            <div className="pill bg-emerald-100 text-emerald-700 mt-1">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" /> {driver.status}
            </div>
          </div>
          <button onClick={() => setAddOpen(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add document
          </button>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-2">
          Driver Qualification File
        </h3>
        <DocumentTable
          documents={driverDocs}
          onAdd={() => setAddOpen(true)}
          showHeaderControls={true}
        />
      </div>

      {addOpen && (
        <AddDocumentModal
          initial={{ ownerType: "Driver", ownerId: id, name: driver.name }}
          onClose={() => setAddOpen(false)}
        />
      )}
    </div>
  );
}
