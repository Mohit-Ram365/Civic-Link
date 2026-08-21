"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Download, FileText, Printer, Share2, Sparkles, Loader2 } from "lucide-react";
import { AnalyticsChart } from "@/components/charts";
import { Card } from "@/components/ui";

const analytics = [
  "Complaint Trend",
  "Resolution Progress",
  "Issue Distribution",
  "Priority Distribution",
  "Department Performance",
  "Budget Analysis",
  "Worker Performance",
  "Municipality Ranking",
  "Infrastructure Health",
  "Recurring Problems",
  "Prediction",
  "Heatmap"
];

const chartTypes = ["Line Chart", "Bar Chart", "Horizontal Bar", "Pie Chart", "Donut Chart", "Area Chart", "Radar", "Scatter", "Timeline"];

export function GovernmentAnalytics({ data }: { data: Array<Record<string, string | number>> }) {
  const [analyticsType, setAnalyticsType] = useState(analytics[0]);
  const [chartType, setChartType] = useState(chartTypes[1]);
  const [report, setReport] = useState("");
  const [generating, setGenerating] = useState(false);
  const chartData = useMemo(() => {
    if (chartType === "Scatter") return data.map((d, i) => ({ ...d, x: i + 1 }));
    return data;
  }, [data, chartType]);

  const reportSummary = useMemo(() => {
    if (!data || data.length === 0) return "No data available for analysis.";
    const total = data.reduce((sum, d) => sum + Number(d.value), 0);
    const sorted = [...data].sort((a, b) => Number(b.value) - Number(a.value));
    const top = sorted.slice(0, 3);
    const bottom = sorted.slice(-1)[0];
    const nameOf = (d: Record<string, string | number>): string => String(d.name ?? "").replace("\n", " ");
    const topNames = top.map(nameOf).join(", ");
    return {
      total,
      topItems: top,
      topNames,
      bottomItem: bottom ? nameOf(bottom) : "",
      topShare: total > 0 ? Math.round((Number(top[0]?.value || 0) / total) * 100) : 0,
      summary: `Of ${total} total reports, "${topNames}" account for the highest volume with ${top[0] ? nameOf(top[0]) : ""} leading at ${total > 0 ? Math.round((Number(top[0]?.value || 0) / total) * 100) : 0}% of all complaints.`
    };
  }, [data]);

  async function generateReport() {
    setGenerating(true);
    const res = await fetch("/api/decision-report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ analyticsType, data: data.slice(0, 10) }) });
    const body = await res.json();
    setReport(body.report);
    setGenerating(false);
    toast.success("AI decision report generated");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <Card>
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Analytics
            <select className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" value={analyticsType} onChange={(e) => setAnalyticsType(e.target.value)}>
              {analytics.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
            Chart Type
            <select className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100" value={chartType} onChange={(e) => setChartType(e.target.value)}>
              {chartTypes.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <AnalyticsChart type={chartType} data={chartData} />
      </Card>
      <Card>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950">AI Decision Support</h2>
            <p className="text-xs text-slate-500">Generate AI-powered insights</p>
          </div>
        </div>
        <button
          onClick={generateReport}
          disabled={generating}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-4 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:from-slate-800 hover:to-slate-700 disabled:opacity-60 active:scale-[0.98]"
        >
          {generating ? <><Loader2 size={18} className="animate-spin" /> Generating...</> : <><Sparkles size={18} /> Generate AI Decision Report</>}
        </button>
        {report && (
          <div className="mt-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-50/50 p-4 text-sm leading-6 text-blue-950 border border-blue-100 animate-fade-in">
            {report}
          </div>
        )}
        <div className="mt-4 grid gap-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recommended Actions</p>
          {["Deploy 2 road repair teams", "Increase sanitation in Ward 8", "Focus on repeat pothole corridors", "Schedule inspection every Friday"].map((item) => (
            <div key={item} className="rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700 transition-all hover:shadow-sm">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-700">!</span>
                {item}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {[
            { icon: FileText, label: "PDF" },
            { icon: Download, label: "Excel/CSV" },
            { icon: Printer, label: "Print" },
            { icon: Share2, label: "Share" },
          ].map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="grid min-h-11 place-items-center rounded-xl bg-slate-100 text-slate-700 transition-all duration-200 hover:bg-slate-200 hover:shadow-sm active:scale-[0.97]"
              title={label}
            >
              <Icon size={19} />
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}