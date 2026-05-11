export const today = () => new Date(new Date().toDateString());

export const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const t = today();
  const diff = Math.round((d.getTime() - t.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const expiryStatus = (dateStr) => {
  const days = daysUntil(dateStr);
  if (days === null) return { key: "none", label: "—", days: null };
  if (days < 0) return { key: "expired", label: `${days} Days`, days };
  if (days <= 30) return { key: "soon", label: `${days} Days`, days };
  return { key: "ok", label: `${days} Days`, days };
};

export const statusBadgeClasses = {
  expired: "bg-red-100 text-red-700",
  soon: "bg-amber-100 text-amber-700",
  ok: "bg-emerald-100 text-emerald-700",
  none: "bg-slate-100 text-slate-600",
};

export const dateBadgeClasses = {
  expired: "bg-red-100 text-red-700",
  soon: "bg-amber-100 text-amber-700",
  ok: "bg-emerald-100 text-emerald-700",
  none: "bg-slate-100 text-slate-600",
};
