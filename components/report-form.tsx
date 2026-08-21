"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Brain, Building2, Camera, CheckCircle2, ChevronDown, ImagePlus, LocateFixed, Send, Video, X, Loader2 } from "lucide-react";
import { Card, PriorityPill } from "@/components/ui";
import type { AiAnalysis } from "@/lib/types";

const initial = {
  title: "",
  description: "",
  address: "",
  latitude: "",
  longitude: ""
};

export function ReportForm() {
  const [form, setForm] = useState(initial);
  const [analysis, setAnalysis] = useState<AiAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageBase64, setImageBase64] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [municipalities, setMunicipalities] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedMunicipalityId, setSelectedMunicipalityId] = useState("");
  const [municipalityDropdownOpen, setMunicipalityDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    fetch("/api/municipalities")
      .then((r) => r.json())
      .then((d) => setMunicipalities(d.municipalities || []))
      .catch(() => {});
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMunicipalityDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  async function handlePhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageBase64(String(reader.result ?? ""));
    reader.readAsDataURL(file);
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
    setImageBase64(canvas.toDataURL("image/jpeg", 0.88));
    stopCamera();
    setCameraOpen(false);
  }

  async function analyze() {
    if (!imageBase64) {
      toast.error("Add or capture a photo before AI analysis");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, imageBase64, latitude: Number(form.latitude), longitude: Number(form.longitude) })
      });
      const data = await res.json();
      if (res.ok && data.analysis) {
        setAnalysis(data.analysis);
        toast.success("AI priority analysis completed");
      } else {
        toast.error(data.error || "AI analysis failed. Please try again.");
      }
    } catch {
      toast.error("Analysis request failed. Check your connection.");
    }
    setLoading(false);
  }

  async function submit() {
    if (!analysis) return;
    if (!selectedMunicipalityId) {
      toast.error("Please select a municipality");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, imageBase64, latitude: Number(form.latitude), longitude: Number(form.longitude), analysis, municipalityId: selectedMunicipalityId })
      });
      const body = await res.json();
      if (res.ok) {
        toast.success("Complaint submitted to priority queue");
        setForm(initial);
        setAnalysis(null);
        setImageBase64("");
      } else {
        toast.error(body.error || "Failed to submit complaint. Please try again.");
      }
    } catch {
      toast.error("Network error submitting complaint. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
      <Card>
        <div className="mb-5 flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700">
            <Camera size={22} />
          </span>
          <div>
            <h2 className="text-xl font-bold text-slate-950">Report New Issue</h2>
            <p className="text-sm text-slate-500">Upload evidence, choose location, then let AI score urgency.</p>
          </div>
        </div>
        <div className="grid gap-4">
          {/* Photo upload */}
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(event) => handlePhoto(event.target.files?.[0])}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 text-sm font-bold text-blue-700 ring-1 ring-blue-100 transition-all duration-200 hover:bg-blue-100"
              >
                <ImagePlus size={18} /> Add Photo
              </button>
              <button
                type="button"
                onClick={openCamera}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white transition-all duration-200 hover:bg-slate-800"
              >
                <Video size={18} /> Open Camera
              </button>
            </div>
            {imageBase64 ? (
              <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200">
                <img src={imageBase64} alt="Complaint evidence preview" className="h-56 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageBase64("")}
                  className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg bg-white/90 text-slate-700 shadow transition hover:bg-white"
                  aria-label="Remove photo"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div className="mt-3 grid min-h-32 place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-sm text-slate-500">
                <div>
                  <Camera size={24} className="mx-auto mb-2 text-slate-300" />
                  Citizen photo evidence will appear here.
                </div>
              </div>
            )}
          </div>

          {/* Municipality Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Municipality</label>
            <button
              type="button"
              onClick={() => setMunicipalityDropdownOpen(!municipalityDropdownOpen)}
              className="flex w-full items-center justify-between min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-900 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            >
              <span className={selectedMunicipalityId ? "" : "text-slate-400"}>
                {selectedMunicipalityId ? municipalities.find(m => m.id === selectedMunicipalityId)?.name : "Select a municipality..."}
              </span>
              <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${municipalityDropdownOpen ? "rotate-180" : ""}`} />
            </button>
            {municipalityDropdownOpen && (
              <div className="absolute z-10 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden animate-slide-down">
                {municipalities.map((mun) => (
                  <button
                    key={mun.id}
                    type="button"
                    onClick={() => {
                      setSelectedMunicipalityId(mun.id);
                      setMunicipalityDropdownOpen(false);
                    }}
                    className={`w-full px-4 py-3 text-left text-sm font-semibold transition hover:bg-blue-50 ${selectedMunicipalityId === mun.id ? "bg-blue-50 text-blue-700" : "text-slate-900"}`}
                  >
                    {mun.name}
                    {selectedMunicipalityId === mun.id && <span className="ml-2 text-blue-600">✔</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Form fields */}
          {(["title", "description", "address", "latitude", "longitude"] as const).map((key) => (
            <label key={key} className="grid gap-1.5 text-sm font-semibold text-slate-700">
              {key.replace(/^\w/, (c) => c.toUpperCase())}
              <input
                className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                value={form[key]}
                placeholder={key === "latitude" ? "Example: 20.2961" : key === "longitude" ? "Example: 85.8245" : ""}
                onChange={(event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))}
              />
            </label>
          ))}

          {/* Map preview */}
          <div className="map-grid relative min-h-[260px] overflow-hidden rounded-xl border border-blue-100 bg-blue-50">
            <div className="absolute left-[54%] top-[42%] grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-red-500 text-white shadow-xl">
              <LocateFixed size={28} />
            </div>
            <div className="absolute bottom-4 left-4 rounded-lg bg-white/90 px-3 py-2 text-sm font-semibold text-slate-700 shadow">
              OpenStreetMap location preview
            </div>
          </div>

          <button
            onClick={analyze}
            disabled={loading || !imageBase64}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-4 font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:from-slate-800 hover:to-slate-700 disabled:opacity-60 active:scale-[0.98]"
          >
            <Brain size={20} /> {loading ? <><Loader2 size={18} className="animate-spin" /> Analyzing...</> : "Analyze with AI"}
          </button>
        </div>
      </Card>

      {/* Camera overlay */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 animate-fade-in">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-4 shadow-modal">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-950">Capture Complaint Photo</h3>
              <button
                type="button"
                onClick={() => { stopCamera(); setCameraOpen(false); }}
                className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-700 transition hover:bg-slate-200"
                aria-label="Close camera"
              >
                <X size={18} />
              </button>
            </div>
            <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full rounded-xl bg-slate-950 object-cover" />
            <button
              type="button"
              onClick={capturePhoto}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600"
            >
              <Camera size={18} /> Capture Photo
            </button>
          </div>
        </div>
      )}

      {/* AI Report Card */}
      <Card className="flex flex-col">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-50 to-violet-100 text-violet-600">
            <Brain size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950">AI Report Card</h2>
            <p className="text-xs text-slate-500">Analysis and scoring results</p>
          </div>
        </div>
        {analysis ? (
          <div className="mt-2 grid flex-1 gap-4">
            {/* Priority Score Hero */}
            <div className="rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-lg">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-slate-400">Priority Score</p>
                <PriorityPill level={analysis.priorityLevel} />
              </div>
              <p className="mt-3 text-5xl font-bold">{analysis.priorityScore}</p>
              <p className="mt-2 text-sm text-slate-400">{analysis.confidence}% confidence</p>
            </div>

            {/* Details */}
            <div className="grid gap-2.5 text-sm">
              <div className="flex justify-between gap-4 rounded-lg bg-slate-50 p-3"><span className="text-slate-500">Issue</span><span className="font-semibold text-slate-900">{analysis.issueType}</span></div>
              <div className="flex justify-between gap-4 rounded-lg bg-slate-50 p-3"><span className="text-slate-500">Department</span><span className="font-semibold text-slate-900">{analysis.recommendedDepartment}</span></div>
              <div className="flex justify-between gap-4 rounded-lg bg-slate-50 p-3"><span className="text-slate-500">Repair Time</span><span className="font-semibold text-slate-900">{analysis.estimatedRepairHours} hours</span></div>
              <div className="flex justify-between gap-4 rounded-lg bg-slate-50 p-3"><span className="text-slate-500">Estimated Cost</span><span className="font-bold text-emerald-700">₹{analysis.estimatedCost.toLocaleString("en-IN")}</span></div>
            </div>

            {/* Reasoning */}
            <p className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-50/50 p-4 text-sm leading-6 text-blue-950 border border-blue-100">
              {analysis.reasoning}
            </p>

            {/* Submit Button */}
            <button
              onClick={submit}
              disabled={loading}
              className="mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 disabled:opacity-60 active:scale-[0.98]"
            >
              {loading ? <><Loader2 size={20} className="animate-spin" /> Submitting...</> : <><Send size={20} /> Submit Complaint</>}
            </button>
          </div>
        ) : (
          <div className="mt-2 grid flex-1 place-items-center rounded-xl border border-dashed border-slate-300 p-8 text-center">
            <div>
              <CheckCircle2 className="mx-auto text-slate-300" size={48} />
              <p className="mt-3 text-sm text-slate-500">AI result appears here after analysis.</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}