"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FileText, Eye, CheckCircle, X, DollarSign, Clock, User, Building2, Loader2 } from "lucide-react";
import { Card, PriorityPill } from "@/components/ui";

type TenderWithDetails = {
  id: string;
  status: string;
  complaint: {
    id: string;
    title: string;
    issueType: string;
    priorityLevel: string;
    address: string;
    ward: string;
    description: string | null;
    imageUrl: string | null;
    department: { name: string } | null;
    citizen: { name: string } | null;
  };
  bids: Array<{
    id: string;
    materialCost: number;
    workerCost: number;
    totalCost: number;
    totalTiming: number;
    notes: string | null;
    status: string;
    createdAt: string;
    worker: {
      id: string;
      user: { name: string; email: string };
      performance: number;
      projectsDone: number;
      bio: string | null;
      skills: string | null;
    };
  }>;
  assignedBid: {
    id: string;
    totalCost: number;
    worker: { user: { name: string } };
  } | null;
};

export function MunicipalityTenderPanel({ tenders: initialTenders }: { tenders: TenderWithDetails[] }) {
  const [tenders, setTenders] = useState(initialTenders);
  const [reviewing, setReviewing] = useState<TenderWithDetails | null>(null);
  const [assigning, setAssigning] = useState<string | null>(null);

  async function assignTender(tenderId: string, bidId: string) {
    setAssigning(bidId);
    const res = await fetch(`/api/tenders/${tenderId}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bidId })
    });
    const data = await res.json();
    setAssigning(null);
    if (res.ok) {
      toast.success("Tender assigned successfully!");
      const refresh = await fetch("/api/tenders");
      const fresh = await refresh.json();
      setTenders(fresh.tenders);
      setReviewing(null);
    } else {
      toast.error(data.error || "Failed to assign tender");
    }
  }

  if (tenders.length === 0) {
    return (
      <Card>
        <div className="flex items-center gap-2.5 mb-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-500">
            <FileText size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-950">Tenders</h2>
        </div>
        <p className="text-sm text-slate-500">No tenders opened yet. Click "Open Tender" on a complaint to start.</p>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Tenders</h2>
              <p className="text-xs text-slate-500">Open and assigned tenders</p>
            </div>
          </div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">{tenders.length} Active</span>
        </div>
        <div className="grid gap-3">
          {tenders.filter(t => t.status === "OPEN").map((tender) => (
            <div key={tender.id} className="rounded-xl border border-slate-200 bg-white p-4 transition-all hover:shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-950 truncate">{tender.complaint.title}</h3>
                  <p className="text-xs text-slate-500">{tender.complaint.ward} • {tender.complaint.department?.name}</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shrink-0">{tender.status}</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm text-slate-500">{tender.bids.length} bid(s) received</span>
                <button
                  onClick={() => setReviewing(tender)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition-all duration-200 hover:bg-blue-100"
                >
                  <Eye size={14} /> Review Bids
                </button>
              </div>
            </div>
          ))}
          {tenders.filter(t => t.status === "ASSIGNED").map((tender) => (
            <div key={tender.id} className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-950 truncate">{tender.complaint.title}</h3>
                  <p className="text-xs text-slate-500">Assigned to: {tender.assignedBid?.worker.user.name}</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 shrink-0">ASSIGNED</span>
              </div>
              {tender.assignedBid && (
                <p className="mt-2 text-sm font-bold text-emerald-700">₹{tender.assignedBid.totalCost.toLocaleString("en-IN")}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Review Bids Modal */}
      {reviewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in" onClick={() => setReviewing(null)}>
          <div className="relative max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-modal" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setReviewing(null)} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200">
              <X size={18} />
            </button>

            <div className="mb-5 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-950">{reviewing.complaint.title}</h2>
                <PriorityPill level={reviewing.complaint.priorityLevel} />
              </div>
              <p className="mt-1 text-sm text-slate-500">{reviewing.complaint.address}</p>
            </div>

            {reviewing.bids.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">No bids received yet for this tender.</div>
            ) : (
              <div className="grid gap-4">
                {reviewing.bids.map((bid) => (
                  <div key={bid.id} className="rounded-xl border border-slate-200 bg-white p-5 transition-all hover:shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-100 to-blue-200 text-sm font-bold text-blue-700">
                          {bid.worker.user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-950">{bid.worker.user.name}</h3>
                          <p className="text-xs text-slate-500">{bid.worker.user.email}</p>
                          {bid.worker.bio && <p className="mt-1 text-xs text-slate-600">{bid.worker.bio}</p>}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-emerald-700">₹{bid.totalCost.toLocaleString("en-IN")}</p>
                        <p className="text-xs text-slate-500">{bid.totalTiming} hours</p>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-50 p-2.5">
                        <p className="text-slate-500">Material</p>
                        <p className="font-semibold text-slate-900">₹{bid.materialCost.toLocaleString("en-IN")}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5">
                        <p className="text-slate-500">Labor</p>
                        <p className="font-semibold text-slate-900">₹{bid.workerCost.toLocaleString("en-IN")}</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 p-2.5">
                        <p className="text-slate-500">Experience</p>
                        <p className="font-semibold text-slate-900">{bid.worker.projectsDone} projects</p>
                      </div>
                    </div>
                    {bid.notes && <p className="mt-2 text-xs text-slate-500 italic">Note: {bid.notes}</p>}
                    <button
                      onClick={() => assignTender(reviewing.id, bid.id)}
                      disabled={assigning === bid.id}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 disabled:opacity-60 active:scale-[0.98]"
                    >
                      {assigning === bid.id ? (
                        <><Loader2 size={16} className="animate-spin" /> Assigning...</>
                      ) : (
                        <><CheckCircle size={16} /> Assign Tender to {bid.worker.user.name}</>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}