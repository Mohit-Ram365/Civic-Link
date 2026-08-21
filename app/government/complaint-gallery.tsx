"use client";

import { useState } from "react";
import { Card } from "@/components/ui";
import { Eye, Image as ImageIcon } from "lucide-react";
import { ComplaintDetailModal, type ComplaintDetail } from "@/components/complaint-detail-modal";

type ComplaintBasic = {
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
  citizen?: { name: string; email: string; phone: string | null } | null;
  anonymousReporter?: string;
};

export function GovernmentComplaintGallery({ complaints }: { complaints: ComplaintBasic[] }) {
  const [selected, setSelected] = useState<ComplaintDetail | null>(null);

  const withImages = complaints.filter((c) => c.imageUrl);

  function openDetail(c: ComplaintBasic) {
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
      citizen: undefined,
      anonymousReporter: (c as any).anonymousReporter || "Anonymous Citizen",
      task: null,
    });
  }

  const getPriorityColor = (level: string) => {
    const colors: Record<string, string> = {
      CRITICAL: "bg-red-100 text-red-700",
      HIGH: "bg-orange-100 text-orange-700",
      MEDIUM: "bg-amber-100 text-amber-700",
      LOW: "bg-emerald-100 text-emerald-700",
    };
    return colors[level] || "bg-slate-100 text-slate-700";
  };

  return (
    <>
      <Card>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600">
            <ImageIcon size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950">Recent Complaint Images</h2>
            <p className="text-xs text-slate-500">Photo evidence from citizens</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {withImages.slice(0, 9).map((c) => (
            <div key={c.id} className="group relative cursor-pointer overflow-hidden rounded-xl" onClick={() => openDetail(c)}>
              <img src={c.imageUrl ?? ""} alt={c.title} className="h-24 w-full rounded-xl border border-slate-200 object-cover transition-all duration-300 group-hover:scale-110" />
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 opacity-0 transition-all duration-200 group-hover:opacity-100">
                <Eye size={20} className="text-white" />
              </div>
              <div className="absolute inset-x-0 bottom-0 rounded-b-xl bg-gradient-to-t from-black/60 to-transparent p-2">
                <p className="truncate text-xs font-semibold text-white">{c.issueType} - {c.ward}</p>
              </div>
            </div>
          ))}
          {withImages.length === 0 && (
            <div className="col-span-3 py-8 text-center text-sm text-slate-400">
              <ImageIcon size={32} className="mx-auto mb-2 text-slate-300" />
              No uploaded images yet
            </div>
          )}
        </div>
      </Card>
      <Card>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 text-slate-600">
            <Eye size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950">All Complaints</h2>
            <p className="text-xs text-slate-500">{complaints.length} total reports</p>
          </div>
        </div>
        <div className="grid gap-2">
          {complaints.slice(0, 8).map((c) => (
            <div
              key={c.id}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 transition-all duration-200 hover:border-blue-200 hover:bg-blue-50 hover:shadow-sm"
              onClick={() => openDetail(c)}
            >
              {c.imageUrl ? (
                <img src={c.imageUrl} alt={c.title} className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover" />
              ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] text-slate-400">N/A</span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{c.title}</p>
                <p className="truncate text-xs text-slate-500">{c.ward} • {c.issueType}</p>
              </div>
              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", getPriorityColor(c.priorityLevel))}>
                {c.priorityLevel}
              </span>
              <Eye size={14} className="shrink-0 text-slate-400" />
            </div>
          ))}
        </div>
      </Card>
      {selected && <ComplaintDetailModal complaint={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}