"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { DollarSign, Clock, CheckCircle, X, FileText, Loader2 } from "lucide-react";

type Tender = {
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
    department: { name: string } | null;
  };
};

export function WorkerTenderBidPanel({ tenders }: { tenders: Tender[] }) {
  const [showBidForm, setShowBidForm] = useState<string | null>(null);
  const [bidForm, setBidForm] = useState({ materialCost: "", workerCost: "", totalTiming: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);

  const openTenders = tenders.filter((t) => t.status === "OPEN");

  async function submitBid(tenderId: string) {
    if (!bidForm.materialCost || !bidForm.workerCost || !bidForm.totalTiming) {
      toast.error("Please fill in material cost, worker cost, and timing");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/tenders/${tenderId}/bid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialCost: Number(bidForm.materialCost),
          workerCost: Number(bidForm.workerCost),
          totalTiming: Number(bidForm.totalTiming),
          notes: bidForm.notes || null
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Bid submitted successfully!");
        setShowBidForm(null);
        setBidForm({ materialCost: "", workerCost: "", totalTiming: "", notes: "" });
      } else {
        toast.error(data.error || "Failed to submit bid");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  }

  if (openTenders.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-500">
            <FileText size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-950">Open Tenders</h2>
        </div>
        <p className="text-sm text-slate-500">No open tenders available right now.</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-600">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Open Tenders</h2>
              <p className="text-xs text-slate-500">Bid on available work</p>
            </div>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">{openTenders.length} Available</span>
        </div>
        <div className="grid gap-3">
          {openTenders.map((tender) => (
            <div key={tender.id} className="rounded-xl border border-slate-200 bg-white p-4 transition-all hover:shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-950 truncate">{tender.complaint.title}</h3>
                  <p className="text-xs text-slate-500">{tender.complaint.ward} • {tender.complaint.department?.name}</p>
                  {tender.complaint.description && (
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{tender.complaint.description}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setShowBidForm(tender.id)}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 active:scale-[0.98]"
              >
                <DollarSign size={16} /> Accept Tender & Submit Bid
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Bid Form Modal */}
      {showBidForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in" onClick={() => setShowBidForm(null)}>
          <div className="relative w-full max-w-lg animate-scale-in rounded-2xl bg-white p-6 shadow-modal" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowBidForm(null)} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200">
              <X size={18} />
            </button>
            <h2 className="text-xl font-bold text-slate-950">Submit Your Bid</h2>
            <p className="mt-1 text-sm text-slate-500">Enter your cost and timeline estimates</p>

            <div className="mt-5 grid gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Cost Breakdown</label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-1 text-xs text-slate-500">Material Cost (₹)</p>
                    <input
                      type="number"
                      value={bidForm.materialCost}
                      onChange={(e) => setBidForm((f) => ({ ...f, materialCost: e.target.value }))}
                      className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition-all duration-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="e.g. 15000"
                    />
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-slate-500">Worker Cost (₹)</p>
                    <input
                      type="number"
                      value={bidForm.workerCost}
                      onChange={(e) => setBidForm((f) => ({ ...f, workerCost: e.target.value }))}
                      className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition-all duration-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="e.g. 8000"
                    />
                  </div>
                </div>
                {bidForm.materialCost && bidForm.workerCost && (
                  <p className="mt-2 text-sm font-bold text-emerald-700">
                    Total: ₹{(Number(bidForm.materialCost) + Number(bidForm.workerCost)).toLocaleString("en-IN")}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  <Clock size={14} className="inline mr-1" /> Total Time (hours)
                </label>
                <input
                  type="number"
                  value={bidForm.totalTiming}
                  onChange={(e) => setBidForm((f) => ({ ...f, totalTiming: e.target.value }))}
                  className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition-all duration-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  placeholder="e.g. 48"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Notes (optional)</label>
                <textarea
                  value={bidForm.notes}
                  onChange={(e) => setBidForm((f) => ({ ...f, notes: e.target.value }))}
                  className="min-h-20 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition-all duration-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  placeholder="Any additional details about your bid..."
                />
              </div>

              <button
                onClick={() => submitBid(showBidForm)}
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 disabled:opacity-60 active:scale-[0.98]"
              >
                {submitting ? (
                  <><Loader2 size={18} className="animate-spin" /> Submitting...</>
                ) : (
                  <><CheckCircle size={18} /> Submit Bid</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}