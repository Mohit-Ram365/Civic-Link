"use client";

import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, Clock, Camera, ImagePlus, X, Send, HeartHandshake, MapPinned, DollarSign, FileText, Loader2 } from "lucide-react";
import { PriorityPill, Card } from "@/components/ui";
import { ComplaintDetailModal, type ComplaintDetail } from "@/components/complaint-detail-modal";

type TaskWithBid = {
  id: string;
  complaint: {
    id: string;
    title: string;
    description: string | null;
    imageUrl: string | null;
    afterImageUrl: string | null;
    address: string;
    ward: string;
    issueType: string;
    priorityLevel: string;
    priorityScore: number;
    status: string;
    latitude: number;
    longitude: number;
    createdAt: Date;
    department: { name: string } | null;
    citizen: { name: string; email: string; phone: string | null } | null;
  };
  completedAt: Date | null;
  bidAmount?: number;
};

export function WorkerProcessingPanel({ tasks, tenders }: { tasks: TaskWithBid[]; tenders: Array<{ id: string; complaintId?: string; status: string; bidAmount?: number; totalTiming?: number; assignedAt?: string }> }) {
  const [activeTab, setActiveTab] = useState<"processing" | "completed">("processing");
  const [selectedTask, setSelectedTask] = useState<TaskWithBid | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completionImage, setCompletionImage] = useState("");
  const [completionNotes, setCompletionNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [showDetail, setShowDetail] = useState<ComplaintDetail | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  async function openCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 0);
    } catch {
      toast.error("Camera access was blocked or unavailable");
    }
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const context = canvas.getContext("2d");
    context?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCompletionImage(canvas.toDataURL("image/jpeg", 0.88));
    stopCamera();
    setCameraOpen(false);
  }

  function handlePhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCompletionImage(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  }

  const processingTasks = tasks.filter((t) => !t.completedAt);
  const completedTasks = tasks.filter((t) => t.completedAt);

  async function completeWork() {
    if (!completionImage) {
      toast.error("Please upload or capture a completion photo");
      return;
    }
    if (!selectedTask) return;

    setLoading(true);
    try {
      const res = await fetch("/api/work/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          complaintId: selectedTask.complaint.id,
          imageBase64: completionImage,
          notes: completionNotes
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Work completed! Municipality notified.");
        setShowCompleteModal(false);
        setCompletionImage("");
        setCompletionNotes("");
        setSelectedTask(null);
        window.location.reload();
      } else {
        toast.error(data.error || "Failed to complete work");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  function getBidAmount(task: TaskWithBid): number | null {
    const tender = tenders.find((t) => t.complaintId === task.complaint.id);
    return tender?.bidAmount || null;
  }

  function getTenderInfo(task: TaskWithBid) {
    return tenders.find((t) => t.complaintId === task.complaint.id);
  }

  return (
    <>
      {/* Tabs */}
      <div className="flex rounded-xl border border-slate-200 bg-white p-0.5 text-sm">
        <button
          onClick={() => setActiveTab("processing")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-semibold transition-all duration-200 ${
            activeTab === "processing" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-800"
          }`}
        >
          <Clock size={16} /> Processing ({processingTasks.length})
        </button>
        <button
          onClick={() => setActiveTab("completed")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-semibold transition-all duration-200 ${
            activeTab === "completed" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-800"
          }`}
        >
          <CheckCircle2 size={16} /> Completed ({completedTasks.length})
        </button>
      </div>

      {/* Content */}
      <div className="mt-4 grid gap-3">
        {activeTab === "processing" && processingTasks.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 animate-fade-in">
            <Clock size={32} className="mx-auto mb-2 text-slate-300" />
            No work in progress. Assign a tender from Municipality to get started.
          </div>
        )}

        {activeTab === "completed" && completedTasks.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 animate-fade-in">
            <CheckCircle2 size={32} className="mx-auto mb-2 text-slate-300" />
            No completed work yet.
          </div>
        )}

        {(activeTab === "processing" ? processingTasks : completedTasks).map((task) => {
          const bidAmt = getBidAmount(task);
          const tenderInfo = getTenderInfo(task);
          return (
            <div key={task.id} className="rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:shadow-sm animate-fade-in">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex gap-3 flex-1 min-w-0">
                  {task.complaint.imageUrl ? (
                    <img src={task.complaint.imageUrl} alt={task.complaint.title} className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover" />
                  ) : (
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-slate-100 text-[10px] text-slate-400">N/A</span>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-950 truncate">{task.complaint.title}</h3>
                      <PriorityPill level={task.complaint.priorityLevel} />
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <MapPinned size={12} /> {task.complaint.address}
                    </p>
                    <p className="text-xs text-slate-500">{task.complaint.department?.name}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      {bidAmt && (
                        <p className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <DollarSign size={12} /> Bid: ₹{bidAmt.toLocaleString("en-IN")}
                        </p>
                      )}
                      {tenderInfo?.assignedAt && (
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock size={12} /> Assigned {new Date(tenderInfo.assignedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </p>
                      )}
                      {tenderInfo?.totalTiming && (
                        <p className="flex items-center gap-1 text-xs font-medium text-amber-700">
                          <Clock size={12} /> Est. {tenderInfo.totalTiming}h
                        </p>
                      )}
                    </div>
                    {task.completedAt && (
                      <p className="mt-1 text-xs text-emerald-600">
                        <CheckCircle2 size={12} className="inline" /> Completed {new Date(task.completedAt).toLocaleDateString("en-IN")}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-4 grid gap-2">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      setSelectedTask(task);
                      setShowDetail({
                        id: task.complaint.id, title: task.complaint.title,
                        description: task.complaint.description, imageUrl: task.complaint.imageUrl,
                        address: task.complaint.address, ward: task.complaint.ward,
                        issueType: task.complaint.issueType, status: task.complaint.status,
                        priorityLevel: task.complaint.priorityLevel, priorityScore: task.complaint.priorityScore,
                        reportCount: 0, confidence: 0, estimatedCost: 0, estimatedRepairHours: 0,
                        aiReasoning: null, sensitiveLocation: false, publicSafetyRisk: 0,
                        latitude: task.complaint.latitude, longitude: task.complaint.longitude,
                        createdAt: task.complaint.createdAt.toISOString(),
                        department: task.complaint.department, citizen: null, task: null
                      });
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-200"
                  >
                    <FileText size={16} /> View Details
                  </button>

                  {!task.completedAt && (
                    <button
                      onClick={() => { setSelectedTask(task); setShowCompleteModal(true); }}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 active:scale-[0.98]"
                    >
                      <Camera size={18} /> Complete Work
                    </button>
                  )}

                  {task.completedAt && task.complaint.afterImageUrl && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700">
                      <CheckCircle2 size={16} /> Image Submitted ✓
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Modal */}
      {showDetail && <ComplaintDetailModal complaint={showDetail} onClose={() => setShowDetail(null)} />}

      {/* Complete Work Modal */}
      {showCompleteModal && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in" onClick={() => setShowCompleteModal(false)}>
          <div className="relative max-h-[90vh] w-full max-w-lg animate-scale-in overflow-y-auto rounded-2xl bg-white p-6 shadow-modal" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowCompleteModal(false)} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200">
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold text-slate-950">Complete Work</h2>
            <p className="mt-1 text-sm text-slate-500">{selectedTask.complaint.title} • {selectedTask.complaint.address}</p>

            {getBidAmount(selectedTask) && (
              <div className="mt-3 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-50/50 p-3 text-sm border border-emerald-100">
                <span className="font-semibold text-emerald-800">Your Bid: ₹{getBidAmount(selectedTask)?.toLocaleString("en-IN")}</span>
              </div>
            )}

            <div className="mt-5 grid gap-4">
              {/* Image upload section */}
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">Completion Photo <span className="text-red-500">*</span></p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-50"
                  >
                    <ImagePlus size={18} /> Upload
                  </button>
                  <button
                    type="button"
                    onClick={openCamera}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-semibold text-white transition-all duration-200 hover:bg-slate-800"
                  >
                    <Camera size={18} /> Camera
                  </button>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handlePhoto(e.target.files?.[0])} />
                {completionImage && (
                  <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200">
                    <img src={completionImage} alt="Completion evidence" className="h-48 w-full object-cover" />
                    <button onClick={() => setCompletionImage("")} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/90 text-slate-600 transition hover:bg-white" aria-label="Remove">
                      <X size={15} />
                    </button>
                  </div>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Notes <span className="text-slate-400">(optional)</span></label>
                <textarea
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  className="min-h-20 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition-all duration-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  placeholder="Any additional details about the completed work..."
                />
              </div>

              {/* Submit */}
              <button
                onClick={completeWork}
                disabled={loading}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 disabled:opacity-60 active:scale-[0.98]"
              >
                {loading ? <><Loader2 size={18} className="animate-spin" /> Submitting...</> : <><Send size={18} /> Complete Work</>}
              </button>
              <p className="text-center text-xs text-slate-400">After completing, the municipality will be notified with the image and notes.</p>
            </div>
          </div>
        </div>
      )}

      {/* Camera overlay */}
      {cameraOpen && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/80 p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-modal">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-950">Capture Completion Photo</h3>
              <button onClick={() => { stopCamera(); setCameraOpen(false); }} className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200">
                <X size={18} />
              </button>
            </div>
            <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full rounded-xl bg-slate-950 object-cover" />
            <button onClick={capturePhoto} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600">
              <Camera size={18} /> Capture Photo
            </button>
          </div>
        </div>
      )}
    </>
  );
}