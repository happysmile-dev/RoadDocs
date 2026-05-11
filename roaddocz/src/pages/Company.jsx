import { useState } from "react";
import { Save, Building2 } from "lucide-react";
import { useStore, updateCompany } from "../store/store.js";
import DocumentTable from "../components/DocumentTable.jsx";
import AddDocumentModal from "../components/AddDocumentModal.jsx";

export default function Company() {
  const company = useStore((s) => s.company);
  const documents = useStore((s) => s.documents);
  const companyDocs = documents.filter((d) => d.ownerType === "Company");

  const [form, setForm] = useState(company);
  const [saved, setSaved] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  const updateInsurance = (patch) =>
    setForm((f) => ({ ...f, insurance: { ...f.insurance, ...patch } }));

  const save = () => {
    updateCompany(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink-900">Company Profile</h2>
              <p className="text-sm text-ink-500">
                Information shown on audit-ready exports.
              </p>
            </div>
          </div>
          <button onClick={save} className="btn-primary">
            <Save className="w-4 h-4" />
            {saved ? "Saved" : "Save changes"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Company name">
            <input
              className="input"
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </Field>
          <Field label="DOT number">
            <input
              className="input"
              value={form.dotNumber}
              onChange={(e) => update({ dotNumber: e.target.value })}
            />
          </Field>
          <Field label="MC number">
            <input
              className="input"
              value={form.mcNumber}
              onChange={(e) => update({ mcNumber: e.target.value })}
            />
          </Field>
          <Field label="EIN">
            <input
              className="input"
              value={form.ein}
              onChange={(e) => update({ ein: e.target.value })}
            />
          </Field>
          <Field label="Safety rating">
            <select
              className="input"
              value={form.safetyRating}
              onChange={(e) => update({ safetyRating: e.target.value })}
            >
              <option>Satisfactory</option>
              <option>Conditional</option>
              <option>Unsatisfactory</option>
              <option>Unrated</option>
            </select>
          </Field>
          <Field label="Authority status">
            <select
              className="input"
              value={form.authorityStatus}
              onChange={(e) => update({ authorityStatus: e.target.value })}
            >
              <option>Active</option>
              <option>Inactive</option>
              <option>Pending</option>
            </select>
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
          <Field label="Address">
            <input
              className="input"
              value={form.address}
              onChange={(e) => update({ address: e.target.value })}
            />
          </Field>
        </div>

        <h3 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mt-6 mb-3">
          Insurance
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Carrier">
            <input
              className="input"
              value={form.insurance.carrier}
              onChange={(e) => updateInsurance({ carrier: e.target.value })}
            />
          </Field>
          <Field label="Policy number">
            <input
              className="input"
              value={form.insurance.policyNumber}
              onChange={(e) => updateInsurance({ policyNumber: e.target.value })}
            />
          </Field>
          <Field label="Coverage">
            <input
              className="input"
              value={form.insurance.coverage}
              onChange={(e) => updateInsurance({ coverage: e.target.value })}
            />
          </Field>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-ink-700 uppercase tracking-wide mb-2">
          Company document vault
        </h3>
        <DocumentTable documents={companyDocs} onAdd={() => setAddOpen(true)} />
      </div>

      {addOpen && (
        <AddDocumentModal
          initial={{ ownerType: "Company", ownerId: "company" }}
          onClose={() => setAddOpen(false)}
        />
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-ink-700 uppercase tracking-wide">
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
