"use client";

import { useState } from "react";
import { Eye, FileText, ArrowUpDown, Search } from "lucide-react";
import toast from "react-hot-toast";
import { PriorityPill } from "@/components/ui";
import { ComplaintDetailModal, type ComplaintDetail } from "@/components/complaint-detail-modal";

type RawComplaint = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  ward: string;
  address: string;
  issueType: string;
  priorityLevel: string;
  priorityScore: number;
  reportCount: number;
  status: string;
  confidence: number;
  estimatedCost: number;
  estimatedRepairHours: number;
  aiReasoning: string | null;
  sensitiveLocation: boolean;
  publicSafetyRisk: number;
  latitude: number;
  longitude: number;
  createdAt: Date;
  department: { name: string } | null;
  citizen: { name: string; email: string; phone: string | null } | null;
  task: { worker: { user: { name: string } } } | null;
};

function getTimeSortValue(c: RawComplaint): number {
  return new Date(c.createdAt).getTime();
}

type SortKey = "priority" | "time";

export function MunicipalityComplaintTable({ complaints }: { complaints: RawComplaint[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("priority");
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<ComplaintDetail | null>(null);
  const [openingTender, setOpeningTender] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  async function openTender(complaintId: string) {
    setOpeningTender(complaintId);
    try {
      const res = await fetch("/api/tenders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaintId })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Tender opened successfully!");
        window.location.reload();
      } else {
        toast.error(data.error || "Failed to open tender");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setOpeningTender(null);
    }
  }

  const sorted = [...complaints]
    .filter((c) =>
      searchQuery === "" ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.ward.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.issueType.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortKey === "priority") {
        if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
        return getTimeSortValue(a) - getTimeSortValue(b);
      }
      return getTimeSortValue(b) - getTimeSortValue(a);
    });

  const displayed = showAll ? sorted : sorted.slice(0, 14);

  function openDetail(c: RawComplaint) {
    setSelected({
      id: c.id,
      title: c.title,
      description: c.description,
      imageUrl: c.imageUrl,
      address: c.address,
      ward: c.ward,
      issueType: c.issueType,
      status: c.status,
      priorityLevel: c.priorityLevel,
      priorityScore: c.priorityScore,
      reportCount: c.reportCount,
      confidence: c.confidence,
      estimatedCost: c.estimatedCost,
      estimatedRepairHours: c.estimatedRepairHours,
      aiReasoning: c.aiReasoning,
      sensitiveLocation: c.sensitiveLocation,
      publicSafetyRisk: c.publicSafetyRisk,
      latitude: c.latitude,
      longitude: c.longitude,
      createdAt: c.createdAt.toISOString(),
      department: c.department,
      citizen: null,
      task: c.task,
    });
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      OPEN: "bg-blue-100 text-blue-700",
      ASSIGNED: "bg-violet-100 text-violet-700",
      IN_PROGRESS: "bg-amber-100 text-amber-700",
      COMPLETED: "bg-emerald-100 text-emerald-700",
      VERIFIED: "bg-emerald-100 text-emerald-700",
      CLOSED: "bg-slate-100 text-slate-700",
    };
    return colors[status] || "bg-slate-100 text-slate-700";
  };

  return (
    <>
      <div className="rounded-xl bg-white p-5 shadow-card">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-950">AI Priority Queue</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{complaints.length} total</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-sm">
              <button
                onClick={() => setSortKey("priority")}
                className={`flex items-center gap-1 rounded-md px-3 py-1.5 font-semibold transition-all duration-200 ${sortKey === "priority" ? "bg-slate-950 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                <ArrowUpDown size={14} /> Priority
              </button>
              <button
                onClick={() => setSortKey("time")}
                className={`flex items-center gap-1 rounded-md px-3 py-1.5 font-semibold transition-all duration-200 ${sortKey === "time" ? "bg-slate-950 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                <ArrowUpDown size={14} /> Time
              </button>
            </div>
            <button
              onClick={() => setShowAll(!showAll)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition-all duration-200 hover:bg-blue-50"
            >
              {showAll ? "Show Less" : `View All (${complaints.length})`}
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search complaints..."
            className="min-h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-separate border-spacing-y-2 text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-[0.1em] text-slate-400">
                <th className="pb-2 font-semibold">Image</th>
                <th className="pb-2 font-semibold">Issue</th>
                <th className="pb-2 font-semibold">Department</th>
                <th className="pb-2 font-semibold">Priority</th>
                <th className="pb-2 font-semibold">Reports</th>
                <th className="pb-2 font-semibold">Worker</th>
                <th className="pb-2 font-semibold">Status</th>
                <th className="pb-2 font-semibold" colSpan={2}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayed.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-sm text-slate-500">
                    {searchQuery ? "No complaints match your search." : "No complaints in the queue."}
                  </td>
                </tr>
              ) : (
                displayed.map((c) => (
                  <tr key={c.id} className="group rounded-xl bg-white shadow-sm transition-all hover:shadow-card">
                    <td className="rounded-l-xl p-2">
                      {c.imageUrl ? (
                        <img src={c.imageUrl} alt={c.title} className="h-12 w-12 rounded-lg border border-slate-200 object-cover" />
                      ) : (
                        <span className="grid h-12 w-12 place-items-center rounded-lg bg-slate-100 text-[10px] text-slate-400">No img</span>
                      )}
                    </td>
                    <td className="p-3">
                      <p className="font-semibold text-slate-950">{c.title}</p>
                      <p className="text-xs text-slate-500">{c.ward}</p>
                    </td>
                    <td className="p-3 text-slate-600">{c.department?.name || <span className="text-slate-400">—</span>}</td>
                    <td className="p-3">
                      <PriorityPill level={c.priorityLevel} />
                      <p className="mt-0.5 text-[10px] text-slate-500">Score {c.priorityScore}</p>
                    </td>
                    <td className="p-3 text-slate-600 font-semibold">{c.reportCount}</td>
                    <td className="p-3 text-slate-600">{c.task?.worker.user.name ?? <span className="text-slate-400">AI recommends</span>}</td>
                    <td className="p-3">
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", getStatusColor(c.status))}>
                        {c.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td className="p-1">
                      <button
                        onClick={() => openDetail(c)}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition-all duration-200 hover:bg-blue-100"
                      >
                        <Eye size={14} /> View
                      </button>
                    </td>
                    <td className="rounded-r-xl p-1">
                      <button
                        onClick={() => openTender(c.id)}
                        disabled={openingTender === c.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition-all duration-200 hover:bg-amber-100 disabled:opacity-50"
                      >
                        <FileText size={14} /> {openingTender === c.id ? "Opening..." : "Tender"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {selected && <ComplaintDetailModal complaint={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}