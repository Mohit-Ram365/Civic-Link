import { cookies } from "next/headers";
import { HardHat, Bell, Trophy, Briefcase, IndianRupee, ListChecks } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AppShell, Card, StatCard } from "@/components/ui";
import { WorkerTenderBidPanel } from "./tender-bid";
import { WorkerProcessingPanel } from "./processing-panel";

export default async function WorkerPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("urbanpulse_user")?.value;

  let worker = userId
    ? await prisma.worker.findUnique({ where: { userId }, include: { user: true, department: true } })
    : await prisma.worker.findFirst({ include: { user: true, department: true } });

  // Auto-create Worker profile if missing
  if (!worker && userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, municipalityId: true },
    });
    if (user) {
      const firstDepartment = await prisma.department.findFirst({
        where: { municipalityId: user.municipalityId || undefined },
      });
      await prisma.worker.create({
        data: {
          userId: user.id,
          departmentId: firstDepartment?.id || "",
          municipalityId: user.municipalityId || "",
          latitude: 20.2961,
          longitude: 85.8245,
          available: true,
          workload: 0,
          performance: 86,
          projectsDone: 0,
          projectsCurrent: 0,
          projectsTotal: 0,
          totalEarnings: 0,
          bio: "Municipal worker",
          skills: "General",
        },
      });
      worker = await prisma.worker.findUnique({
        where: { userId },
        include: { user: true, department: true },
      });
    }
  }

  const tasks = await prisma.task.findMany({
    where: { workerId: worker?.id },
    include: { complaint: { include: { citizen: true, department: true } } },
    orderBy: { createdAt: "desc" }
  });

  const notifications = await prisma.notification.findMany({
    where: { userId: worker?.userId },
    orderBy: { createdAt: "desc" },
    take: 8
  });

  // Fetch worker's accepted bid tenders
  const assignedTenders = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`
    SELECT t.id, t.complaintId, t.status, b.totalCost as bidAmount, b.totalTiming as totalTiming, t.updatedAt as assignedAt
    FROM Tender t
    JOIN Bid b ON b.id = t.assignedBidId
    WHERE t.assignedBidId IS NOT NULL AND b.workerId = ?
  `, worker?.id || "");

  const tendersForProcessing = assignedTenders.map((t: any) => ({
    id: t.id,
    complaintId: t.complaintId,
    status: t.status,
    bidAmount: t.bidAmount,
    totalTiming: t.totalTiming,
    assignedAt: t.assignedAt
  }));

  // Fetch open tenders
  const openTenders = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(`
    SELECT t.id, t.status, c.id as complaintId, c.title, c.issueType, c.priorityLevel, c.address, c.ward,
           c.description, d.name as departmentName
    FROM Tender t
    JOIN Complaint c ON c.id = t.complaintId
    LEFT JOIN Department d ON d.id = c.departmentId
    WHERE t.status = 'OPEN'
    ORDER BY t.createdAt DESC
  `);

  const openTendersMapped = openTenders.map((t: any) => ({
    id: t.id,
    status: t.status,
    complaint: {
      id: t.complaintId,
      title: t.title,
      issueType: t.issueType,
      priorityLevel: t.priorityLevel,
      address: t.address,
      ward: t.ward,
      description: t.description,
      department: { name: t.departmentName }
    }
  }));

  // Fetch complaints from accepted bids that may not have Task records
  const acceptedBidComplaints = await prisma.$queryRawUnsafe<Array<{
    complaintId: string; complaintTitle: string; complaintAddress: string; complaintWard: string;
    complaintIssueType: string; complaintPriorityLevel: string; complaintPriorityScore: number;
    complaintLatitude: number; complaintLongitude: number; complaintCreatedAt: string;
    complaintStatus: string; complaintImageUrl: string | null; complaintDescription: string | null;
    complaintDeptName: string | null; citizenName: string | null; citizenEmail: string | null; citizenPhone: string | null;
    afterImageUrl: string | null;
  }>>(`
    SELECT c.id as complaintId, c.title as complaintTitle, c.address as complaintAddress,
           c.ward as complaintWard, c.issueType as complaintIssueType,
           c.priorityLevel as complaintPriorityLevel, c.priorityScore as complaintPriorityScore,
           c.latitude as complaintLatitude, c.longitude as complaintLongitude,
           c.createdAt as complaintCreatedAt, c.status as complaintStatus,
           c.imageUrl as complaintImageUrl, c.description as complaintDescription,
           c.afterImageUrl as afterImageUrl,
           d.name as complaintDeptName,
           u.name as citizenName, u.email as citizenEmail, u.phone as citizenPhone
    FROM Tender t
    JOIN Complaint c ON c.id = t.complaintId
    LEFT JOIN Department d ON d.id = c.departmentId
    LEFT JOIN User u ON u.id = c.citizenId
    WHERE t.status = 'ASSIGNED' AND t.assignedBidId IS NOT NULL
    AND c.id NOT IN (SELECT complaintId FROM Task WHERE workerId = ?)
  `, worker?.id || "");

  // Build processing items from Tasks
  const taskItems = tasks.map((t) => ({
    id: t.id,
    complaint: {
      id: t.complaint.id,
      title: t.complaint.title,
      description: t.complaint.description,
      imageUrl: t.complaint.imageUrl,
      afterImageUrl: t.complaint.afterImageUrl,
      address: t.complaint.address,
      ward: t.complaint.ward,
      issueType: t.complaint.issueType,
      priorityLevel: t.complaint.priorityLevel,
      priorityScore: t.complaint.priorityScore,
      status: t.complaint.status,
      latitude: t.complaint.latitude,
      longitude: t.complaint.longitude,
      createdAt: t.complaint.createdAt,
      department: t.complaint.department,
      citizen: t.complaint.citizen,
    },
    completedAt: t.completedAt,
  }));

  // Build processing items from accepted bids that lack Task records
  const extraAcceptedItems: Array<{
    id: string;
    complaint: {
      id: string; title: string; description: string | null; imageUrl: string | null;
      afterImageUrl: string | null; address: string; ward: string; issueType: string;
      priorityLevel: string; priorityScore: number; status: string;
      latitude: number; longitude: number; createdAt: Date;
      department: { name: string } | null; citizen: { name: string; email: string; phone: string | null } | null;
    };
    completedAt: null;
  }> = acceptedBidComplaints.map((c: any) => ({
    id: `bid-${c.complaintId}`,
    complaint: {
      id: c.complaintId,
      title: c.complaintTitle,
      description: c.complaintDescription,
      imageUrl: c.complaintImageUrl,
      afterImageUrl: c.afterImageUrl,
      address: c.complaintAddress,
      ward: c.complaintWard,
      issueType: c.complaintIssueType,
      priorityLevel: c.complaintPriorityLevel,
      priorityScore: c.complaintPriorityScore,
      status: c.complaintStatus || "ASSIGNED",
      latitude: Number(c.complaintLatitude),
      longitude: Number(c.complaintLongitude),
      createdAt: new Date(c.complaintCreatedAt),
      department: c.complaintDeptName ? { name: c.complaintDeptName } : null,
      citizen: c.citizenName ? { name: c.citizenName, email: c.citizenEmail, phone: c.citizenPhone } : null,
    },
    completedAt: null,
  }));

  const processingItems = [...taskItems, ...extraAcceptedItems];

  return (
    <AppShell role="Worker">
      <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Assigned Tasks" value={tasks.length} icon="hard-hat" />
        <StatCard label="Completed" value={tasks.filter((t) => t.completedAt).length} icon="check-circle-2" tone="green" />
        <StatCard label="Pending" value={tasks.filter((t) => !t.completedAt).length} icon="clock" tone="amber" />
        <StatCard label="Performance" value={`${worker?.performance ?? 0}%`} icon="star" tone="violet" />
        <StatCard label="Projects Done" value={worker?.projectsDone ?? 0} icon="trophy" tone="blue" />
        <StatCard label="Total Earnings" value={`₹${(worker?.totalEarnings ?? 0).toLocaleString("en-IN")}`} icon="indian-rupee" tone="green" />
      </section>

      {/* Worker Profile Card */}
      {worker && (
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-100 to-blue-200 text-xl font-bold text-blue-700">
                {worker.user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-950">{worker.user.name}</h2>
                <p className="text-sm text-slate-500">{worker.department?.name} • {worker.skills || "Municipal Worker"}</p>
                {worker.bio && <p className="mt-2 max-w-xl text-sm text-slate-600">{worker.bio}</p>}
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <span className="flex items-center gap-1.5"><Trophy size={14} className="text-amber-500" /> {worker.projectsDone} Done</span>
                  <span className="flex items-center gap-1.5"><Briefcase size={14} className="text-blue-500" /> {worker.projectsCurrent} Current</span>
                  <span className="flex items-center gap-1.5"><HardHat size={14} className="text-green-500" /> {worker.projectsTotal} Total</span>
                  <span className="flex items-center gap-1.5"><IndianRupee size={14} className="text-emerald-500" /> ₹{worker.totalEarnings.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${worker.available ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                {worker.available ? "Available" : "Busy"}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">Workload: {worker.workload}</span>
            </div>
          </div>
        </section>
      )}

      <section className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="grid gap-5">
          <Card>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600">
                <ListChecks size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">My Work</h2>
                <p className="text-xs text-slate-500">Manage your assigned tasks</p>
              </div>
            </div>
            <WorkerProcessingPanel tasks={processingItems} tenders={tendersForProcessing} />
          </Card>
          <WorkerTenderBidPanel tenders={openTendersMapped} />
        </div>
        <div className="grid gap-5">
          <Card>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600">
                <Bell size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">Notifications</h2>
                <p className="text-xs text-slate-500">Updates and alerts</p>
              </div>
            </div>
            <div className="grid gap-3">
              {notifications.length > 0 ? (
                notifications.map((note) => (
                  <div key={note.id} className={`flex gap-3 rounded-xl p-3.5 transition-all ${note.read ? "bg-slate-50 hover:bg-slate-100" : "bg-blue-50 hover:bg-blue-100"}`}>
                    <Bell className="mt-0.5 shrink-0 text-blue-600" size={18} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{note.title}</p>
                      <p className="text-sm text-slate-500">{note.message}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{new Date(note.createdAt).toLocaleDateString("en-IN")}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-sm text-slate-500">
                  <Bell size={24} className="mx-auto mb-2 text-slate-300" />
                  No notifications yet
                </div>
              )}
            </div>
          </Card>
        </div>
      </section>
    </AppShell>
  );
}
