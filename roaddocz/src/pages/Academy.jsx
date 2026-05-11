import { GraduationCap, PlayCircle, BookOpen, FileText } from "lucide-react";

const courses = [
  {
    title: "DOT Compliance Basics",
    duration: "12 min",
    description: "What every dispatcher needs to know about DQF and audits.",
    icon: BookOpen,
  },
  {
    title: "Driver Qualification File 101",
    duration: "18 min",
    description: "Build a full DQF from hire to renewal.",
    icon: FileText,
  },
  {
    title: "Pre-trip Inspection Walkthrough",
    duration: "9 min",
    description: "Step-by-step video for new drivers.",
    icon: PlayCircle,
  },
];

export default function Academy() {
  return (
    <div className="space-y-5">
      <div className="card p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand flex items-center justify-center">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-ink-900">RoadDocZ Academy</h2>
          <p className="text-sm text-ink-500">
            Training resources for drivers and safety managers. Coming soon — a
            preview of what we're working on.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {courses.map((c) => (
          <div key={c.title} className="card p-5">
            <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand flex items-center justify-center mb-3">
              <c.icon className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-ink-900">{c.title}</h3>
            <p className="text-sm text-ink-500 mt-1">{c.description}</p>
            <div className="flex items-center justify-between mt-4">
              <span className="text-xs text-ink-500">{c.duration}</span>
              <button className="text-sm text-brand font-medium hover:text-brand-dark">
                Preview →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
