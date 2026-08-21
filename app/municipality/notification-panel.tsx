"use client";

import { useState } from "react";
import { Bell, CheckCircle2, Eye, X, HeartHandshake, Send, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: string;
  createdAt: string;
  complaint: {
    id: string;
    title: string;
    imageUrl: string | null;
    afterImageUrl: string | null;
    address: string;
  } | null;
};

export function MunicipalityNotificationPanel({ notifications }: { notifications: NotificationItem[] }) {
  const [showImage, setShowImage] = useState<string | null>(null);
  const [thankComplaintId, setThankComplaintId] = useState<string | null>(null);
  const [thankMessage, setThankMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [thankedComplaints, setThankedComplaints] = useState<Set<string>>(new Set());

  const workNotifications = notifications.filter((n) => n.type === "WORK_COMPLETED");

  async function sendThankYou(complaintId: string) {
    if (!thankMessage.trim()) {
      toast.error("Please write a thank you message");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/work/thank-citizen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complaintId,
          message: thankMessage
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Thank you sent to citizen! (+10 reward points given)");
        setThankedComplaints((prev) => new Set(prev).add(complaintId));
        setThankComplaintId(null);
        setThankMessage("");
      } else {
        toast.error(data.error || "Failed to send thank you");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSending(false);
    }
  }

  if (workNotifications.length === 0) {
    return (
      <div className="w-full rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-100 text-emerald-600"><Bell size={24} /></span>
          <div>
            <h2 className="text-2xl font-bold text-slate-950">Work Completion Updates</h2>
            <p className="mt-1 text-sm text-slate-500">No work completion updates from workers yet.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="w-full rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-100 text-emerald-600"><Bell size={24} /></span>
            <div>
              <h2 className="text-2xl font-bold text-slate-950">Work Completion Updates</h2>
              <p className="text-sm text-slate-500">Real-time notifications from workers completing their tasks</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-4 py-1.5 text-sm font-bold text-emerald-700">
            {workNotifications.length} Update{workNotifications.length > 1 ? "s" : ""}
          </span>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workNotifications.filter((n) => !thankedComplaints.has(n.complaint?.id || "")).map((note) => {
            const isThanking = thankComplaintId === note.complaint?.id;
            return (
              <div key={note.id} className="rounded-xl border border-emerald-100 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-card-hover">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><CheckCircle2 size={20} /></span>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-bold text-slate-900">{note.title}</p>
                    <p className="mt-1.5 text-sm leading-5 text-slate-600">{note.message}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {note.complaint?.afterImageUrl && (
                        <button
                          onClick={() => setShowImage(note.complaint!.afterImageUrl!)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-all duration-200 hover:bg-blue-100"
                        >
                          <Eye size={14} /> View Photo
                        </button>
                      )}
                      <span className="text-xs text-slate-400 ml-auto">
                        {new Date(note.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="my-3 border-t border-slate-100" />

                {/* Thank Citizen Button */}
                {!isThanking ? (
                  <button
                    onClick={() => setThankComplaintId(note.complaint?.id || null)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-50 to-pink-100/50 px-4 py-2.5 text-sm font-semibold text-pink-700 transition-all duration-200 hover:from-pink-100 hover:to-pink-200 active:scale-[0.98]"
                  >
                    <HeartHandshake size={16} /> Report to User — Thank Citizen
                  </button>
                ) : (
                  <div className="grid gap-2 animate-slide-down">
                    <textarea
                      value={thankMessage}
                      onChange={(e) => setThankMessage(e.target.value)}
                      className="min-h-[80px] w-full rounded-xl border border-pink-200 bg-pink-50/50 px-3 py-2 text-sm outline-none transition-all duration-200 focus:border-pink-500 focus:ring-4 focus:ring-pink-100"
                      placeholder="Write a thank you message to the citizen for contributing to society development..."
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => { setThankComplaintId(null); setThankMessage(""); }}
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition-all duration-200 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => note.complaint?.id && sendThankYou(note.complaint.id)}
                        disabled={sending || !thankMessage.trim()}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-pink-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition-all duration-200 hover:from-pink-700 hover:to-pink-600 disabled:opacity-60 active:scale-[0.98]"
                      >
                        {sending ? (
                          <><Loader2 size={16} className="animate-spin" /> Sending...</>
                        ) : (
                          <><Send size={16} /> Send Thank You</>
                        )}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400">The citizen will receive +10 reward points along with your message.</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Image preview modal */}
      {showImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in" onClick={() => setShowImage(null)}>
          <div className="relative max-h-[85vh] max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowImage(null)} className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-slate-700 shadow transition hover:bg-white">
              <X size={18} />
            </button>
            <img src={showImage} alt="Completed work" className="max-h-[85vh] w-full object-contain" />
          </div>
        </div>
      )}
    </>
  );
}