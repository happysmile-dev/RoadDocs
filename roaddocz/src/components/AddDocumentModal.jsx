import { useMemo, useState } from "react";
import Modal from "./Modal.jsx";
import { useStore, addDocument, updateDocument } from "../store/store.js";

const ownerTypes = ["Company", "Driver", "Vehicle", "Trailer"];

const docTypeOptions = {
  Company: [
    "DOT Authority",
    "MC",
    "BOC-3",
    "UCR",
    "IFTA",
    "IRP",
    "Insurance Certificate",
    "2290 Tax",
    "Drug & Alcohol Consortium",
    "Safety Audit",
    "ELD Documents",
    "Contract",
    "Other",
  ],
  Driver: [
    "CDL Copy",
    "Medical Card",
    "MVR",
    "Employment Application",
    "Drug Test",
    "Annual Review",
    "Safety Training",
    "Driver Agreement",
    "Road Test Certification",
    "Previous Employer Verification",
    "Other",
  ],
  Vehicle: [
    "Registration",
    "Insurance",
    "Annual DOT Inspection",
    "Maintenance Record",
    "ELD Documents",
    "Lease/Ownership",
    "Other",
  ],
  Trailer: [
    "Registration",
    "Annual Inspection",
    "Insurance",
    "Maintenance Record",
    "Tire/Brake Record",
    "Other",
  ],
};

export default function AddDocumentModal({ initial, onClose }) {
  const { drivers, trucks, trailers } = useStore((s) => ({
    drivers: s.drivers,
    trucks: s.trucks,
    trailers: s.trailers,
  }));

  const editing = !!initial?.id;

  const [form, setForm] = useState({
    ownerType: initial?.ownerType ?? "Company",
    ownerId: initial?.ownerId ?? "company",
    name: initial?.name ?? "",
    docType: initial?.docType ?? "DOT Authority",
    description: initial?.description ?? "",
    expiry: initial?.expiry ?? "",
  });

  const ownerOptions = useMemo(() => {
    switch (form.ownerType) {
      case "Driver":
        return drivers.map((d) => ({ id: d.id, label: d.name }));
      case "Vehicle":
        return trucks.map((t) => ({ id: t.id, label: `Unit ${t.unitNumber}` }));
      case "Trailer":
        return trailers.map((t) => ({ id: t.id, label: `Trailer ${t.trailerNumber}` }));
      default:
        return [{ id: "company", label: "Company" }];
    }
  }, [form.ownerType, drivers, trucks, trailers]);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const onOwnerTypeChange = (ownerType) => {
    const opts = docTypeOptions[ownerType];
    const ownerId =
      ownerType === "Company"
        ? "company"
        : ownerType === "Driver"
          ? drivers[0]?.id ?? ""
          : ownerType === "Vehicle"
            ? trucks[0]?.id ?? ""
            : trailers[0]?.id ?? "";
    update({ ownerType, ownerId, docType: opts[0] });
  };

  const submit = () => {
    if (!form.expiry || !form.docType) return;
    let resolvedName = form.name;
    if (!resolvedName) {
      if (form.ownerType === "Company") resolvedName = "Company";
      else if (form.ownerType === "Driver")
        resolvedName = drivers.find((d) => d.id === form.ownerId)?.name ?? "Driver";
      else if (form.ownerType === "Vehicle")
        resolvedName = trucks.find((t) => t.id === form.ownerId)?.unitNumber ?? "Vehicle";
      else if (form.ownerType === "Trailer")
        resolvedName =
          trailers.find((t) => t.id === form.ownerId)?.trailerNumber ?? "Trailer";
    }

    const payload = { ...form, name: resolvedName };
    if (editing) updateDocument(initial.id, payload);
    else addDocument(payload);
    onClose?.();
  };

  return (
    <Modal
      title={editing ? "Edit Document" : "Add Document"}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button onClick={submit} className="btn-primary">
            {editing ? "Save changes" : "Add document"}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            Owner type
          </label>
          <select
            className="input mt-1"
            value={form.ownerType}
            onChange={(e) => onOwnerTypeChange(e.target.value)}
          >
            {ownerTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            Owner
          </label>
          <select
            className="input mt-1"
            value={form.ownerId}
            onChange={(e) => update({ ownerId: e.target.value })}
            disabled={form.ownerType === "Company"}
          >
            {ownerOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            Document type
          </label>
          <select
            className="input mt-1"
            value={form.docType}
            onChange={(e) => update({ docType: e.target.value })}
          >
            {docTypeOptions[form.ownerType].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            Expiration date
          </label>
          <input
            type="date"
            className="input mt-1"
            value={form.expiry}
            onChange={(e) => update({ expiry: e.target.value })}
          />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            Description / Note
          </label>
          <input
            type="text"
            className="input mt-1"
            placeholder="Short description"
            value={form.description}
            onChange={(e) => update({ description: e.target.value })}
          />
        </div>
        <div className="col-span-2">
          <label className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
            File (optional)
          </label>
          <input type="file" className="input mt-1 text-sm" />
          <p className="text-xs text-ink-500 mt-1">
            MVP demo — file metadata is tracked but binary content is not persisted.
          </p>
        </div>
      </div>
    </Modal>
  );
}
