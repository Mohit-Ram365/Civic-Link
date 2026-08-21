"use client";

import { useState } from "react";
import { Eye, ArrowUpDown, Search } from "lucide-react";
import { PriorityPill } from "@/components/ui";
import { ComplaintDetailModal, type ComplaintDetail } from "@/components/complaint-detail-modal";

type RawComplaint = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  address: string;
  ward: string;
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
};

function getTimeSortValue(c: RawComplaint): number {
  return new Date(c.createdAt).getTime();
}

type SortKey = "priority" | "time";

export function CitizenComplaintList({ complaints }: { complaints: RawComplaint[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("priority");
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<ComplaintDetail | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const sorted = [...complaints]
    .filter((c) => 
      searchQuery === "" || 
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.issueType.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortKey === "priority") {
        if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
        return getTimeSortValue(a) - getTimeSortValue(b);
      }
      return getTimeSortValue(b) - getTimeSortValue(a);
    });

  const displayed = showAll ? sorted : sorted.slice(0, 8);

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
      citizen: c.citizen,
      task: null,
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
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-950">Track Complaints</h2>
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
            {complaints.length > 8 && (
              <button
                onClick={() => setShowAll(!showAll)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition-all duration-200 hover:bg-blue-50"
              >
                {showAll ? "Show Less" : `View All (${complaints.length})`}
              </button>
            )}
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

        <div className="grid gap-3">
          {displayed.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
              {searchQuery ? "No complaints match your search." : "No complaints yet. Submit a report to get started."}
            </div>
          ) : (
            displayed.map((complaint) => (
              <div key={complaint.id} className="group rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-slate-300 hover:shadow-card-hover sm:flex sm:items-center sm:gap-4">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {complaint.imageUrl ? (
                    <img src={complaint.imageUrl} alt={complaint.title} className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover" />
                  ) : (
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] text-slate-400">No img</span>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-950 truncate">{complaint.title}</h3>
                      <PriorityPill level={complaint.priorityLevel} />
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500 truncate">{complaint.address} • {complaint.department?.name ?? "Department pending"}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-xs font-semibold text-blue-700">{complaint.reportCount} citizen report(s)</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", getStatusColor(complaint.status))}>
                        {complaint.status.replaceAll("_", " ")}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-3 sm:mt-0">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-slate-950">{complaint.priorityScore}</p>
                    <p className="text-[10px] text-slate-500">Priority Score</p>
                  </div>
                  <button
                    onClick={() => openDetail(complaint)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700 transition-all duration-200 hover:bg-blue-100 active:scale-[0.97]"
                  >
                    <Eye size={14} /> View Details
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      {selected && <ComplaintDetailModal complaint={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}