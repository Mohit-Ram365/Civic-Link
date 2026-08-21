"use client";

import { MapPinned, Clock, HardHat, DollarSign, CheckCircle2, Calendar, Eye } from "lucide-react";
import { PriorityPill } from "@/components/ui";
import { ComplaintDetailModal, type ComplaintDetail } from "@/components/complaint-detail-modal";
import { useState } from "react";

type ProgressItem = {
  complaintId: string;
  complaintTitle: string;
  complaintDescription: string | null;
  complaintImageUrl: string | null;
  complaintAddress: string;
  complaintWard: string;
  complaintIssueType: string;
  complaintPriorityLevel: string;
  complaintPriorityScore: number;
  complaintStatus: string;
  complaintLatitude: number;
  complaintLongitude: number;
  complaintCreatedAt: string;
  complaintDeptName: string | null;
  workerName: string | null;
  bidAmount: number | null;
  totalTiming: number | null;
  assignedAt: string | null;
};

export function CitizenProgress({ items }: { items: ProgressItem[] }) {
  const [selected, setSelected] = useState<ComplaintDetail | null>(null);

  if (items.length === 0) {
    return null;
  }

  return (
    <>
      <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
            <HardHat size={24} />
          </span>
          <div>
            <h2 className="text-2xl font-bold text-slate-950">Work in Progress</h2>
            <p className="text-sm text-slate-500">Your reports that are being worked on by the municipality</p>
          </div>
        </div>

        <div className="grid gap-4">
          {items.map((item) => (
            <div key={item.complaintId} className="rounded-xl border border-emerald-100 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-card-hover">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex gap-4 flex-1 min-w-0">
                  {item.complaintImageUrl ? (
                    <img src={item.complaintImageUrl} alt={item.complaintTitle} className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 object-cover" />
                  ) : (
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] text-slate-400">N/A</span>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-950 truncate">{item.complaintTitle}</h3>
                      <PriorityPill level={item.complaintPriorityLevel} />
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
                      <MapPinned size={14} /> {item.complaintAddress}
                    </p>
                    <p className="text-sm text-slate-500">{item.complaintDeptName || "Department pending"}</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 shrink-0">
                  {item.complaintStatus.replaceAll("_", " ")}
                </span>
              </div>

              {/* Worker & Bid Details */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {item.workerName && (
                  <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-50/50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">Assigned Worker</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-blue-900">
                      <HardHat size={15} /> {item.workerName}
                    </p>
                  </div>
                )}

                {item.assignedAt && (
                  <div className="rounded-xl bg-gradient-to-br from-violet-50 to-violet-50/50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-violet-600">Assigned On</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-violet-900">
                      <Calendar size={15} /> {new Date(item.assignedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                )}

                {item.totalTiming && (
                  <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-50/50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-600">Est. Fix Time</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-amber-900">
                      <Clock size={15} /> {item.totalTiming} hours
                    </p>
                  </div>
                )}

                {item.bidAmount && (
                  <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-50/50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">Est. Cost</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-emerald-900">
                      <DollarSign size={15} /> ₹{item.bidAmount.toLocaleString("en-IN")}
                    </p>
                  </div>
                )}
              </div>

              {/* View details button */}
              <button
                onClick={() =>
                  setSelected({
                    id: item.complaintId,
                    title: item.complaintTitle,
                    description: item.complaintDescription,
                    imageUrl: item.complaintImageUrl,
                    address: item.complaintAddress,
                    ward: item.complaintWard,
                    issueType: item.complaintIssueType,
                    status: item.complaintStatus,
                    priorityLevel: item.complaintPriorityLevel,
                    priorityScore: item.complaintPriorityScore,
                    reportCount: 0,
                    confidence: 0,
                    estimatedCost: item.bidAmount || 0,
                    estimatedRepairHours: item.totalTiming || 0,
                    aiReasoning: null,
                    sensitiveLocation: false,
                    publicSafetyRisk: 0,
                    latitude: item.complaintLatitude,
                    longitude: item.complaintLongitude,
                    createdAt: item.complaintCreatedAt,
                    department: item.complaintDeptName ? { name: item.complaintDeptName } : null,
                    citizen: null,
                    task: item.workerName ? { worker: { user: { name: item.workerName } } } : null,
                  })
                }
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-slate-800 active:scale-[0.98]"
              >
                <Eye size={16} /> View Full Details
              </button>
            </div>
          ))}
        </div>
      </div>

      {selected && <ComplaintDetailModal complaint={selected} onClose={() => setSelected(null)} />}
    </>
  );
}