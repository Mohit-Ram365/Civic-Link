import { cookies } from "next/headers";
import { TrendingUp } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AppShell, Card, StatCard } from "@/components/ui";
import { MunicipalityComplaintTable } from "./complaint-table";
import { MunicipalityTenderPanel } from "./tender-panel";
import { MunicipalityNotificationPanel } from "./notification-panel";

export default async function MunicipalityPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("urbanpulse_user")?.value;

  // Get the logged-in municipality user to scope data
  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId }, include: { municipality: true } })
    : null;

  const municipalityId = user?.municipalityId;

  // Base where clause: if user has a municipality, scope to it, otherwise show all
  const whereClause = municipalityId ? { municipalityId } : {};

  // Fetch complaints with anonymous identity, strip citizen PII for the municipality view
  const complaintsRaw = await prisma.complaint.findMany({
    where: whereClause,
    include: { department: true, task: { include: { worker: { include: { user: true } } } }, citizen: true, anonymous: true },
    orderBy: [{ priorityScore: "desc" }, { createdAt: "asc" }]
  });

  // Strip citizen PII - keep only complaint data and anonymous reporter info
  const complaints = complaintsRaw.map((c: any) => ({
    ...c,
    citizen: undefined,
    anonymousReporter: c.anonymous?.uid
      ? `Reporter ${c.anonymous.uid}`
      : "Anonymous Citizen",
  }));

  const workersAvailable = await prisma.worker.count({ where: { ...whereClause, available: true } });

  // Fetch tender data scoped to municipality
  let tenders: Array<Record<string, unknown>> = [];
  if (municipalityId) {
    tenders = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`
      SELECT t.*, c.title as complaintTitle, c.issueType, c.priorityLevel, c.address, c.ward
      FROM Tender t
      LEFT JOIN Complaint c ON c.id = t.complaintId
      WHERE t.municipalityId = ?
      ORDER BY t.createdAt DESC
    `, municipalityId);
  } else {
    tenders = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`
      SELECT t.*, c.title as complaintTitle, c.issueType, c.priorityLevel, c.address, c.ward
      FROM Tender t
      LEFT JOIN Complaint c ON c.id = t.complaintId
      ORDER BY t.createdAt DESC
    `);
  }

  const tenderIds = tenders.map((t: any) => t.id);
  const bids = tenderIds.length > 0 ? await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`
    SELECT b.*, u.name as workerName, u.email as workerEmail
    FROM Bid b
    LEFT JOIN Worker w ON w.id = b.workerId
    LEFT JOIN User u ON u.id = w.userId
    WHERE b.tenderId IN (${tenderIds.map(() => "?").join(",")})
    ORDER BY b.totalCost ASC
  `, ...tenderIds) : [];

  const tendersMapped = tenders.map((t: any) => {
    const tenderBids = bids.filter((b: any) => b.tenderId === t.id).map((b: any) => ({
      id: b.id, materialCost: b.materialCost, workerCost: b.workerCost,
      totalCost: b.totalCost, totalTiming: b.totalTiming, notes: b.notes,
      status: b.status, createdAt: b.createdAt,
      worker: { id: b.workerId, user: { name: b.workerName, email: b.workerEmail }, performance: 0, projectsDone: 0, bio: null, skills: null }
    }));
    const assigned = tenderBids.find((b: any) => b.id === t.assignedBidId);
    return {
      id: t.id, status: t.status, complaintId: t.complaintId, createdAt: t.createdAt,
      complaint: { id: t.complaintId, title: t.complaintTitle, issueType: t.issueType, priorityLevel: t.priorityLevel, address: t.address, ward: t.ward, description: null, imageUrl: null, department: null, citizen: null },
      bids: tenderBids,
      assignedBid: assigned ? { id: assigned.id, totalCost: assigned.totalCost, worker: { user: { name: assigned.worker.user.name } } } : null
    };
  });

  // Fetch notifications with complaint data scoped to municipality
  let notificationsRaw: Array<Record<string, unknown>> = [];
  if (municipalityId) {
    notificationsRaw = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`
      SELECT n.*, c.title as complaintTitle, c.imageUrl as complaintImageUrl,
             c.afterImageUrl as complaintAfterImageUrl, c.address as complaintAddress,
             c.id as complaintId
      FROM Notification n
      LEFT JOIN Complaint c ON c.id = n.complaintId
      WHERE n.type = 'WORK_COMPLETED' AND c.municipalityId = ?
      ORDER BY n.createdAt DESC
      LIMIT 20
    `, municipalityId);
  } else {
    notificationsRaw = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`
      SELECT n.*, c.title as complaintTitle, c.imageUrl as complaintImageUrl,
             c.afterImageUrl as complaintAfterImageUrl, c.address as complaintAddress,
             c.id as complaintId
      FROM Notification n
      LEFT JOIN Complaint c ON c.id = n.complaintId
      WHERE n.type = 'WORK_COMPLETED'
      ORDER BY n.createdAt DESC
      LIMIT 20
    `);
  }

  const notifications = notificationsRaw.map((n: any) => ({
    id: n.id,
    title: n.title,
    message: n.message,
    type: n.type,
    createdAt: n.createdAt,
    complaint: n.complaintId ? {
      id: n.complaintId,
      title: n.complaintTitle,
      imageUrl: n.complaintImageUrl,
      afterImageUrl: n.complaintAfterImageUrl,
      address: n.complaintAddress
    } : null
  }));

  return (
    <AppShell role={user?.municipality?.name ? `Municipality — ${user.municipality.name}` : "Municipality"}>
      <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Today's Reports" value={complaints.length} icon="clipboard-list" />
        <StatCard label="Solved" value={complaints.filter((c: any) => c.status === "CLOSED").length} icon="check-circle-2" tone="green" />
        <StatCard label="Pending" value={complaints.filter((c: any) => !["CLOSED", "VERIFIED"].includes(c.status)).length} icon="clock" tone="amber" />
        <StatCard label="Critical" value={complaints.filter((c: any) => c.priorityLevel === "CRITICAL").length} icon="alert-triangle" tone="red" />
        <StatCard label="Workers Available" value={workersAvailable} icon="hard-hat" tone="blue" />
        <StatCard label="Avg Repair" value="2.4d" icon="trending-up" tone="violet" />
      </section>

      {/* Work Updates - Full width section */}
      <section className="mt-6 max-w-5xl mx-auto">
        <MunicipalityNotificationPanel notifications={notifications} />
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
        <MunicipalityComplaintTable complaints={complaints as any} />
        <div className="grid gap-5">
          <MunicipalityTenderPanel tenders={tendersMapped} />
          <Card>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 text-blue-600">
                <TrendingUp size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">Worker Selection Logic</h2>
                <p className="text-xs text-slate-500">AI-powered matching algorithm</p>
              </div>
            </div>
            <div className="grid gap-2.5">
              {[
                { label: "Department match", pct: 28 },
                { label: "Distance from location", pct: 20 },
                { label: "Current workload", pct: 18 },
                { label: "Performance score", pct: 16 },
                { label: "Availability", pct: 12 },
                { label: "Special skill", pct: 6 },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-slate-50 p-3.5 transition-all hover:bg-slate-100">
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-semibold text-slate-700">{item.label}</span>
                    <span className="font-bold text-blue-700">{item.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all" style={{ width: `${item.pct}%` }} />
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
