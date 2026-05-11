import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Filter,
  Download,
  MessageCircle,
  Pencil,
  MoreHorizontal,
  Plus,
  Trash2,
  Search,
  Building2,
  Truck,
  Container,
  User,
} from "lucide-react";
import {
  formatDate,
  expiryStatus,
  dateBadgeClasses,
  statusBadgeClasses,
} from "../lib/dates.js";
import { removeDocument } from "../store/store.js";
import AddDocumentModal from "./AddDocumentModal.jsx";

const typeIcon = {
  Company: Building2,
  Driver: User,
  Vehicle: Truck,
  Trailer: Container,
};

const typeStyles = {
  Company: "text-emerald-700",
  Driver: "text-blue-600",
  Vehicle: "text-purple-600",
  Trailer: "text-orange-600",
};

export default function DocumentTable({
  documents,
  onAdd,
  pagination = true,
  showHeaderControls = true,
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: "expiry", dir: "asc" });
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(new Set());
  const [editing, setEditing] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const filtered = useMemo(() => {
    let list = documents.map((d) => ({ ...d, _status: expiryStatus(d.expiry) }));
    if (filter === "expired") list = list.filter((d) => d._status.key === "expired");
    if (filter === "soon") list = list.filter((d) => d._status.key === "soon");
    if (filter === "ok") list = list.filter((d) => d._status.key === "ok");
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.docType.toLowerCase().includes(q) ||
          d.description?.toLowerCase().includes(q),
      );
    }
    list.sort((a, b) => {
      const dir = sort.dir === "asc" ? 1 : -1;
      const av = a[sort.key] ?? "";
      const bv = b[sort.key] ?? "";
      if (sort.key === "expiry") {
        return (new Date(av) - new Date(bv)) * dir;
      }
      return String(av).localeCompare(String(bv)) * dir;
    });
    return list;
  }, [documents, query, sort, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = pagination
    ? filtered.slice((page - 1) * pageSize, page * pageSize)
    : filtered;

  const toggleSort = (key) =>
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const exportCsv = () => {
    const rows = [
      ["Name", "Type", "Description", "Expiry", "Days"],
      ...filtered.map((d) => [
        d.name,
        d.ownerType,
        d.description ?? "",
        d.expiry,
        d._status.days,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `roaddocz-documents-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      {showHeaderControls && (
        <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              className="input pl-9 w-56"
              placeholder="Search"
              value={query}
              onChange={(e) => {
                setPage(1);
                setQuery(e.target.value);
              }}
            />
          </div>
          <div className="relative">
            <select
              className="input pr-8 appearance-none w-36"
              value={filter}
              onChange={(e) => {
                setPage(1);
                setFilter(e.target.value);
              }}
            >
              <option value="all">All</option>
              <option value="expired">Expired</option>
              <option value="soon">Expiring soon</option>
              <option value="ok">Compliant</option>
            </select>
            <Filter className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 pointer-events-none" />
          </div>
          <button onClick={exportCsv} className="btn-ghost">
            <Download className="w-4 h-4" /> Export
          </button>
          {onAdd && (
            <button onClick={onAdd} className="btn-primary">
              <Plus className="w-4 h-4" /> Add
            </button>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-ink-500 text-left">
              <th className="px-5 py-3 w-10">
                <input
                  type="checkbox"
                  className="accent-brand"
                  checked={
                    visible.length > 0 && visible.every((v) => selected.has(v.id))
                  }
                  onChange={(e) => {
                    setSelected((prev) => {
                      const next = new Set(prev);
                      visible.forEach((v) =>
                        e.target.checked ? next.add(v.id) : next.delete(v.id),
                      );
                      return next;
                    });
                  }}
                />
              </th>
              {[
                ["name", "Name"],
                ["ownerType", "Type"],
                ["description", "Description"],
                ["expiry", "Expiry Date"],
                ["expiry", "Days"],
              ].map(([key, label], i) => (
                <th key={i} className="px-3 py-3 font-semibold">
                  <button
                    className="inline-flex items-center gap-1 hover:text-ink-900"
                    onClick={() => toggleSort(key)}
                  >
                    {label} <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              ))}
              <th className="px-3 py-3 font-semibold">Note</th>
              <th className="px-5 py-3 font-semibold">Miscellaneous</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-12 text-center text-ink-500 text-sm"
                >
                  No documents to show.
                </td>
              </tr>
            )}
            {visible.map((d) => {
              const Icon = typeIcon[d.ownerType] ?? Building2;
              const isSel = selected.has(d.id);
              return (
                <tr
                  key={d.id}
                  className={`border-t border-ink-300/30 hover:bg-canvas/60 ${
                    isSel ? "bg-brand-50/40" : ""
                  }`}
                >
                  <td className="px-5 py-4">
                    <input
                      type="checkbox"
                      className="accent-brand"
                      checked={isSel}
                      onChange={() => toggleSelect(d.id)}
                    />
                  </td>
                  <td className="px-3 py-4 font-medium text-ink-900">{d.name}</td>
                  <td className="px-3 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 ${typeStyles[d.ownerType]}`}
                    >
                      <Icon className="w-4 h-4" /> {d.ownerType}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-ink-700">{d.description}</td>
                  <td className="px-3 py-4">
                    <span className={`pill ${dateBadgeClasses[d._status.key]}`}>
                      {formatDate(d.expiry)}
                    </span>
                  </td>
                  <td className="px-3 py-4">
                    <span className={`pill ${statusBadgeClasses[d._status.key]}`}>
                      {d._status.label}
                    </span>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        title="View note"
                        className="text-brand hover:text-brand-dark"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                      <button
                        title="Edit"
                        className="text-brand hover:text-brand-dark"
                        onClick={() => setEditing(d)}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-4 relative">
                    <button
                      className="text-ink-500 hover:text-ink-900"
                      onClick={() => setOpenMenu(openMenu === d.id ? null : d.id)}
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                    {openMenu === d.id && (
                      <div className="absolute right-5 top-12 z-20 card w-44 py-1 text-sm">
                        <button
                          className="w-full text-left px-3 py-2 hover:bg-canvas"
                          onClick={() => {
                            setEditing(d);
                            setOpenMenu(null);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="w-full text-left px-3 py-2 hover:bg-canvas text-red-600 flex items-center gap-2"
                          onClick={() => {
                            removeDocument(d.id);
                            setOpenMenu(null);
                          }}
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pagination && filtered.length > 0 && (
        <div className="flex items-center justify-between px-5 py-3 text-sm text-ink-500">
          <span>
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              className="px-2 py-1 rounded hover:bg-canvas disabled:opacity-40"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ‹
            </button>
            {Array.from({ length: Math.min(totalPages, 3) }).map((_, i) => {
              const n = i + 1;
              return (
                <button
                  key={n}
                  className={`w-7 h-7 rounded ${
                    page === n ? "bg-brand text-white" : "hover:bg-canvas"
                  }`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              );
            })}
            {totalPages > 3 && <span className="px-1">…</span>}
            {totalPages > 3 && (
              <button
                className={`w-7 h-7 rounded ${
                  page === totalPages ? "bg-brand text-white" : "hover:bg-canvas"
                }`}
                onClick={() => setPage(totalPages)}
              >
                {totalPages}
              </button>
            )}
            <button
              className="px-2 py-1 rounded hover:bg-canvas disabled:opacity-40"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              ›
            </button>
          </div>
        </div>
      )}

      {editing && (
        <AddDocumentModal initial={editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}
