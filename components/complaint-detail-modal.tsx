"use client";

import { X, MapPin, Calendar, User, AlertTriangle, Building2, Hash, FileText, Target, DollarSign, Clock, Layers, type LucideIcon, Shield, Info } from "lucide-react";
import { PriorityPill } from "@/components/ui";

export interface ComplaintDetail {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  address: string;
  ward: string;
  issueType: string;
  status: string;
  priorityLevel: string;
  priorityScore: number;
  reportCount: number;
  confidence: number;
  estimatedCost: number;
  estimatedRepairHours: number;
  aiReasoning: string | null;
  sensitiveLocation: boolean;
  publicSafetyRisk: number;
  latitude: number;
  longitude: number;
  createdAt: string | Date;
  department: { name: string } | null;
  citizen?: { name: string; email: string; phone: string | null } | null;
  anonymousReporter?: string;
  task: { worker: { user: { name: string } } } | null;
}

export function ComplaintDetailModal({
  complaint,
  onClose
}: {
  complaint: ComplaintDetail;
  onClose: () => void;
}) {
  const createdDate = new Date(complaint.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  // Determine the reporter display
  const reporterDisplay = complaint.anonymousReporter
    ? complaint.anonymousReporter
    : complaint.citizen?.name
      ? complaint.citizen.name
      : "Anonymous Citizen";

  // Check if this is a public/non-citizen view
  const isAnonymousView = !!complaint.anonymousReporter;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 transition-all duration-200 hover:bg-slate-200 hover:text-slate-700"
        >
          <X size={18} />
        </button>

        {/* Image */}
        <div className="mb-5 overflow-hidden rounded-xl border border-slate-200">
          {complaint.imageUrl ? (
            <img
              src={complaint.imageUrl}
              alt={complaint.title}
              className="max-h-[320px] w-full object-contain bg-slate-50"
            />
          ) : (
            <div className="flex h-48 items-center justify-center bg-slate-100 text-sm text-slate-400">
              <div className="text-center">
                <Info size={32} className="mx-auto mb-2 text-slate-300" />
                No image uploaded
              </div>
            </div>
          )}
        </div>

        {/* Header */}
        <div className="mb-5 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-950">{complaint.title}</h2>
            <PriorityPill level={complaint.priorityLevel} />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin size={14} />
            {complaint.address} • Ward {complaint.ward}
          </p>
        </div>

        {/* Detail grid */}
        <div className="grid gap-3 sm:grid-cols-2">
          <DetailField icon={FileText} label="Issue Type" value={complaint.issueType} />
          <DetailField icon={Building2} label="Department" value={complaint.department?.name ?? "Not assigned"} />
          <DetailField icon={Target} label="Status" value={complaint.status.replaceAll("_", " ")} />
          <DetailField icon={AlertTriangle} label="Priority Score" value={`${complaint.priorityScore}/100`} />
          <DetailField icon={Hash} label="Report Count" value={`${complaint.reportCount} citizen(s)`} />
          <DetailField icon={Layers} label="Confidence" value={`${complaint.confidence}%`} />
          <DetailField icon={DollarSign} label="Est. Cost" value={`₹${complaint.estimatedCost.toLocaleString("en-IN")}`} />
          <DetailField icon={Clock} label="Est. Repair Time" value={`${complaint.estimatedRepairHours} hours`} />
          <DetailField icon={AlertTriangle} label="Public Safety Risk" value={`${complaint.publicSafetyRisk}/10`} />
          <DetailField icon={MapPin} label="Location" value={`${complaint.latitude.toFixed(4)}, ${complaint.longitude.toFixed(4)}`} />
          <DetailField icon={Calendar} label="Reported On" value={createdDate} />
          <DetailField
            icon={isAnonymousView ? Shield : User}
            label={isAnonymousView ? "Anonymous Reporter" : "Reported By"}
            value={reporterDisplay}
          />
        </div>

        {/* Description */}
        {complaint.description && (
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Description</p>
            <p className="text-sm leading-6 text-slate-700">{complaint.description}</p>
          </div>
        )}

        {/* AI Reasoning */}
        {complaint.aiReasoning && (
          <div className="mt-3 rounded-xl bg-gradient-to-br from-blue-50 to-blue-50/50 p-4 border border-blue-100">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-blue-700">AI Analysis</p>
            <p className="text-sm leading-6 text-blue-900">{complaint.aiReasoning}</p>
          </div>
        )}

        {/* Assigned Worker */}
        {complaint.task?.worker.user.name && (
          <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-50/50 p-3.5 text-sm border border-emerald-100">
            <User size={16} className="text-emerald-600" />
            <span className="font-semibold text-emerald-800">Assigned to:</span> {complaint.task.worker.user.name}
          </div>
        )}
      </div>
    </div>
  );
}

function DetailField({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 transition-all hover:bg-slate-100">
      <Icon size={16} className="mt-0.5 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 text-sm font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}