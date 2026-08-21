import { CheckCircle2, HardHat, MapPinned, DollarSign } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AppShell, Card, StatCard } from "@/components/ui";
import { GovernmentAnalytics } from "@/components/government-analytics";
import { GovernmentComplaintGallery } from "./complaint-gallery";

export const dynamic = "force-dynamic";

export default async function GovernmentPage() {
  const complaints = await prisma.complaint.findMany({ include: { department: true, municipality: true, citizen: true } });
  const solved = complaints.filter((c) => ["VERIFIED", "CLOSED"].includes(c.status)).length;
  const critical = complaints.filter((c) => c.priorityLevel === "CRITICAL").length;

  // Fetch recent completed/submitted work across all municipalities
  const recentWork = await prisma.$queryRawUnsafe<Array<{
    complaintTitle: string; complaintAddress: string; complaintWard: string;
    complaintIssueType: string; complaintPriorityLevel: string;
    municipalityName: string; workerName: string | null;
    completedAt: string; afterImageUrl: string | null;
  }>>(`
    SELECT c.title as complaintTitle, c.address as complaintAddress, c.ward as complaintWard,
           c.issueType as complaintIssueType, c.priorityLevel as complaintPriorityLevel,
           m.name as municipalityName, u.name as workerName,
           t.completedAt as completedAt, c.afterImageUrl as afterImageUrl
    FROM Task t
    JOIN Complaint c ON c.id = t.complaintId
    JOIN Worker w ON w.id = t.workerId
    JOIN User u ON u.id = w.userId
    JOIN Municipality m ON m.id = c.municipalityId
    WHERE t.completedAt IS NOT NULL
    ORDER BY t.completedAt DESC
    LIMIT 8
  `);
  const byIssue = Object.values(
    complaints.reduce<Record<string, { name: string; value: number }>>((acc, complaint) => {
      acc[complaint.issueType] ??= { name: complaint.issueType.replace(" ", "\n"), value: 0 };
      acc[complaint.issueType].value += 1;
      return acc;
    }, {})
  );

  return (
    <AppShell role="Government">
      {/* Filters */}
      <section className="grid gap-3 rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm sm:grid-cols-4 lg:grid-cols-8">
        {["Country", "State", "City", "Municipality", "Department", "Priority", "Date Range", "More Filters"].map((filter, i) => (
          <select key={filter} className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100">
            <option>{i === 0 ? "India" : filter}</option>
          </select>
        ))}
      </section>

      {/* Stats */}
      <section className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <StatCard label="Total Reports" value={complaints.length.toLocaleString("en-IN")} icon="landmark" />
        <StatCard label="Solved" value={solved} icon="check-circle-2" tone="green" />
        <StatCard label="Pending" value={complaints.length - solved} icon="clock" tone="amber" />
        <StatCard label="Critical" value={critical} icon="alert-triangle" tone="red" />
        <StatCard label="Avg Repair Time" value="2.4d" icon="shield-check" tone="blue" />
        <StatCard label="Health Score" value="78/100" icon="gauge" tone="green" />
        <StatCard label="Budget Used" value="₹12.6L" icon="banknote" tone="violet" />
        <StatCard label="Satisfaction" value="92%" icon="heart-handshake" tone="green" />
      </section>

      {/* Recent Completed Work Section */}
      {recentWork.length > 0 && (
        <section className="mt-6">
          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-white p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
                <HardHat size={24} />
              </span>
              <div>
                <h2 className="text-2xl font-bold text-slate-950">Recent Completed Work</h2>
                <p className="text-sm text-slate-500">Workers across municipalities submitting completed reports</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentWork.map((work: any, i: number) => (
                <div key={i} className="rounded-xl border border-emerald-100 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-card-hover">
                  <div className="flex items-start gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                      <CheckCircle2 size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{work.complaintTitle}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                        <MapPinned size={11} /> {work.complaintAddress}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-1.5 text-[11px]">
                    <p className="text-slate-600"><span className="font-semibold">Worker:</span> {work.workerName || "N/A"}</p>
                    <p className="text-slate-600"><span className="font-semibold">Municipality:</span> {work.municipalityName}</p>
                    <p className="text-slate-600">
                      <span className="font-semibold">Completed:</span>{' '}
                      {new Date(work.completedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Analytics & Gallery */}
      <section className="mt-6">
        <GovernmentAnalytics data={byIssue} />
      </section>
      <section className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-600">
              <MapPinned size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Infrastructure Heatmap</h2>
              <p className="text-xs text-slate-500">Visual representation of reported issues</p>
            </div>
          </div>
          <div className="map-grid relative min-h-[310px] overflow-hidden rounded-xl border border-slate-200 bg-emerald-50">
            {complaints.slice(0, 18).map((c, i) => (
              <span
                key={c.id}
                className={`absolute h-8 w-8 rounded-full opacity-75 blur-[1px] transition-all hover:opacity-100 hover:scale-125 ${c.priorityScore > 80 ? "bg-red-500" : c.priorityScore > 55 ? "bg-amber-400" : "bg-emerald-500"}`}
                style={{ left: `${12 + ((i * 17) % 78)}%`, top: `${14 + ((i * 23) % 70)}%` }}
              />
            ))}
          </div>
        </Card>
        <div className="grid gap-5">
          <GovernmentComplaintGallery complaints={complaints} />
          <Card>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-50 to-violet-100 text-violet-600">
                <HardHat size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">End-to-End Flow</h2>
                <p className="text-xs text-slate-500">How the platform works</p>
              </div>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {["Citizen reports issue", "AI scores priority", "Municipality assigns worker", "Worker repairs", "AI verifies before/after", "Citizen notified", "Feedback captured", "Government improves city"].map((step) => (
                <div key={step} className="rounded-xl bg-slate-50 p-3.5 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-100 hover:shadow-sm">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-700 text-[10px] font-bold text-white">→</span>
                    {step}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
