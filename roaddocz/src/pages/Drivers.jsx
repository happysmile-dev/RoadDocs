import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Pencil, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import Modal from "../components/Modal.jsx";
import { useStore, addDriver, updateDriver, removeDriver } from "../store/store.js";
import { daysUntil } from "../lib/dates.js";

const emptyDriver = {
  name: "",
  phone: "",
  email: "",
  cdlNumber: "",
  cdlClass: "A",
  hireDate: "",
  status: "Active",
  emergencyContact: "",
};

export default function Drivers() {
  const drivers = useStore((s) => s.drivers);
  const documents = useStore((s) => s.documents);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    return drivers
      .map((d) => {
        const docs = documents.filter(
          (doc) => doc.ownerType === "Driver" && doc.ownerId === d.id,
        );
        const expiringDocs = docs.filter((doc) => {
          const days = daysUntil(doc.expiry);
          return days !== null && days <= 30;
        });
        const compliance =
          docs.length === 0
            ? 0
            : Math.round(((docs.length - expiringDocs.length) / docs.length) * 100);
        return { ...d, docCount: docs.length, expiringCount: expiringDocs.length, compliance };
      })
      .filter((d) => d.name.toLowerCase().includes(query.toLowerCase()));
  }, [drivers, documents, query]);

  return (
    <div className="space-y-4">
      <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <input
            className="input pl-9"
            placeholder="Search drivers"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button onClick={() => setEditing(emptyDriver)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add driver
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-ink-500">
              <th className="px-5 py-3 font-semibold">Driver</th>
              <th className="px-3 py-3 font-semibold">CDL</th>
              <th className="px-3 py-3 font-semibold">Hire date</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Documents</th>
              <th className="px-3 py-3 font-semibold">Compliance</th>
              <th className="px-5 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-ink-500">
                  No drivers yet. Add one to get started.
                </td>
              </tr>
            )}
            {list.map((d) => (
              <tr key={d.id} className="border-t border-ink-300/30 hover:bg-canvas/50">
                <td className="px-5 py-4">
                  <Link
                    to={`/drivers/${d.id}`}
                    className="font-medium text-ink-900 hover:text-brand"
                  >
                    {d.name}
                  </Link>
                  <div className="text-xs text-ink-500">{d.email}</div>
                </td>
                <td className="px-3 py-4 text-ink-700">
                  Class {d.cdlClass} · {d.cdlNumber}
                </td>
                <td className="px-3 py-4 text-ink-700">{d.hireDate || "—"}</td>
                <td className="px-3 py-4">
                  <span
                    className={`pill ${
                      d.status === "Active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {d.status}
                  </span>
                </td>
                <td className="px-3 py-4 text-ink-700">
                  {d.docCount}
                  {d.expiringCount > 0 && (
                    <span className="ml-2 inline-flex items-center gap-1 text-amber-700 text-xs">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {d.expiringCount} need attention
                    </span>
                  )}
                </td>
                <td className="px-3 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 rounded-full bg-ink-300/40 overflow-hidden">
                      <div
                        className={`h-full ${
                          d.compliance >= 80
                            ? "bg-emerald-500"
                            : d.compliance >= 50
                              ? "bg-amber-500"
                              : "bg-red-500"
                        }`}
                        style={{ width: `${d.compliance}%` }}
                      />
                    </div>
                    <span className="text-xs text-ink-700 font-medium">
                      {d.compliance}%
                    </span>
                    {d.compliance >= 80 && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                  </div>
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      onClick={() => setEditing(d)}
                      className="text-brand hover:text-brand-dark"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Remove ${d.name}?`)) removeDriver(d.id);
                      }}
                      className="text-red-500 hover:text-red-700"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <DriverFormModal
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(payload) => {
            if (editing.id) updateDriver(editing.id, payload);
            else addDriver(payload);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function DriverFormModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial);
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  return (
    <Modal
      title={initial.id ? "Edit Driver" : "Add Driver"}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            onClick={() => onSave(form)}
            className="btn-primary"
            disabled={!form.name}
          >
            Save driver
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Full name" required>
          <input
            className="input"
            value={form.name}
            onChange={(e) => update({ name: e.target.value })}
          />
        </Field>
        <Field label="Phone">
          <input
            className="input"
            value={form.phone}
            onChange={(e) => update({ phone: e.target.value })}
          />
        </Field>
        <Field label="Email">
          <input
            className="input"
            value={form.email}
            onChange={(e) => update({ email: e.target.value })}
          />
        </Field>
        <Field label="CDL number">
          <input
            className="input"
            value={form.cdlNumber}
            onChange={(e) => update({ cdlNumber: e.target.value })}
          />
        </Field>
        <Field label="CDL class">
          <select
            className="input"
            value={form.cdlClass}
            onChange={(e) => update({ cdlClass: e.target.value })}
          >
            <option>A</option>
            <option>B</option>
            <option>C</option>
          </select>
        </Field>
        <Field label="Hire date">
          <input
            type="date"
            className="input"
            value={form.hireDate}
            onChange={(e) => update({ hireDate: e.target.value })}
          />
        </Field>
        <Field label="Status">
          <select
            className="input"
            value={form.status}
            onChange={(e) => update({ status: e.target.value })}
          >
            <option>Active</option>
            <option>On Leave</option>
            <option>Terminated</option>
          </select>
        </Field>
        <Field label="Emergency contact">
          <input
            className="input"
            value={form.emergencyContact}
            onChange={(e) => update({ emergencyContact: e.target.value })}
          />
        </Field>
      </div>
    </Modal>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
