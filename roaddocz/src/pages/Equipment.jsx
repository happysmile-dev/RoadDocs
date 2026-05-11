import { useState } from "react";
import { Plus, Truck, Container, Pencil, Trash2 } from "lucide-react";
import Modal from "../components/Modal.jsx";
import {
  useStore,
  addTruck,
  updateTruck,
  removeTruck,
  addTrailer,
  updateTrailer,
  removeTrailer,
} from "../store/store.js";

const tabs = [
  { key: "trucks", label: "Trucks" },
  { key: "trailers", label: "Trailers" },
];

export default function Equipment() {
  const [tab, setTab] = useState("trucks");

  return (
    <div className="space-y-4">
      <div className="card p-2 flex gap-1 w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === t.key
                ? "bg-brand text-white"
                : "text-ink-700 hover:bg-canvas"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "trucks" ? <TrucksList /> : <TrailersList />}
    </div>
  );
}

function TrucksList() {
  const trucks = useStore((s) => s.trucks);
  const documents = useStore((s) => s.documents);
  const [editing, setEditing] = useState(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          onClick={() =>
            setEditing({
              unitNumber: "",
              vin: "",
              make: "",
              model: "",
              year: "",
              plate: "",
              eldProvider: "",
            })
          }
          className="btn-primary"
        >
          <Plus className="w-4 h-4" /> Add truck
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {trucks.map((t) => {
          const docs = documents.filter(
            (d) => d.ownerType === "Vehicle" && d.ownerId === t.id,
          );
          return (
            <div key={t.id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-ink-900">Unit {t.unitNumber}</div>
                    <div className="text-xs text-ink-500">
                      {t.year} {t.make} {t.model}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditing(t)}
                    className="text-brand hover:text-brand-dark"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Remove unit ${t.unitNumber}?`)) removeTruck(t.id);
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <Info label="VIN" value={t.vin} />
                <Info label="Plate" value={t.plate} />
                <Info label="ELD" value={t.eldProvider} />
                <Info label="Documents" value={`${docs.length}`} />
              </dl>
            </div>
          );
        })}
      </div>

      {editing && (
        <TruckForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(payload) => {
            if (editing.id) updateTruck(editing.id, payload);
            else addTruck(payload);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function TrailersList() {
  const trailers = useStore((s) => s.trailers);
  const documents = useStore((s) => s.documents);
  const [editing, setEditing] = useState(null);

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          onClick={() =>
            setEditing({
              trailerNumber: "",
              vin: "",
              type: "Dry Van",
              year: "",
              plate: "",
            })
          }
          className="btn-primary"
        >
          <Plus className="w-4 h-4" /> Add trailer
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {trailers.map((t) => {
          const docs = documents.filter(
            (d) => d.ownerType === "Trailer" && d.ownerId === t.id,
          );
          return (
            <div key={t.id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                    <Container className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-ink-900">
                      Trailer {t.trailerNumber}
                    </div>
                    <div className="text-xs text-ink-500">
                      {t.year} · {t.type}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditing(t)}
                    className="text-brand hover:text-brand-dark"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Remove trailer ${t.trailerNumber}?`))
                        removeTrailer(t.id);
                    }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <Info label="VIN" value={t.vin} />
                <Info label="Plate" value={t.plate} />
                <Info label="Type" value={t.type} />
                <Info label="Documents" value={`${docs.length}`} />
              </dl>
            </div>
          );
        })}
      </div>

      {editing && (
        <TrailerForm
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(payload) => {
            if (editing.id) updateTrailer(editing.id, payload);
            else addTrailer(payload);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-ink-500 uppercase tracking-wide">{label}</dt>
      <dd className="text-ink-700 font-medium">{value || "—"}</dd>
    </div>
  );
}

function TruckForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial);
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  return (
    <Modal
      title={initial.id ? "Edit Truck" : "Add Truck"}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            onClick={() => onSave(form)}
            className="btn-primary"
            disabled={!form.unitNumber}
          >
            Save truck
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        {[
          ["unitNumber", "Unit number"],
          ["vin", "VIN"],
          ["make", "Make"],
          ["model", "Model"],
          ["year", "Year"],
          ["plate", "Plate"],
          ["eldProvider", "ELD provider"],
        ].map(([key, label]) => (
          <label key={key} className="block">
            <span className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
              {label}
            </span>
            <input
              className="input mt-1"
              value={form[key] ?? ""}
              onChange={(e) => update({ [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </Modal>
  );
}

function TrailerForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial);
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  return (
    <Modal
      title={initial.id ? "Edit Trailer" : "Add Trailer"}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            onClick={() => onSave(form)}
            className="btn-primary"
            disabled={!form.trailerNumber}
          >
            Save trailer
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            Trailer number
          </span>
          <input
            className="input mt-1"
            value={form.trailerNumber}
            onChange={(e) => update({ trailerNumber: e.target.value })}
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            Type
          </span>
          <select
            className="input mt-1"
            value={form.type}
            onChange={(e) => update({ type: e.target.value })}
          >
            {["Dry Van", "Reefer", "Flatbed", "Tanker", "Step Deck", "Other"].map(
              (t) => (
                <option key={t}>{t}</option>
              ),
            )}
          </select>
        </label>
        {[
          ["vin", "VIN"],
          ["year", "Year"],
          ["plate", "Plate"],
        ].map(([key, label]) => (
          <label key={key} className="block">
            <span className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
              {label}
            </span>
            <input
              className="input mt-1"
              value={form[key] ?? ""}
              onChange={(e) => update({ [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </Modal>
  );
}
