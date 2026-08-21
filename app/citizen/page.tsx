import { cookies } from "next/headers";
import { Award, Bell, Plus, Sparkles, Star, Trophy, UserCog } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AppShell, ButtonLink, Card, StatCard, EmptyState } from "@/components/ui";
import { ReportForm } from "@/components/report-form";
import { CitizenComplaintList } from "./complaint-list";
import { CitizenProgress } from "./citizen-progress";

export default async function CitizenPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("urbanpulse_user")?.value;

  const citizen = userId
    ? await prisma.user.findUnique({ where: { id: userId }, include: { rewardHistory: { orderBy: { createdAt: "desc" }, take: 20 } } })
    : await prisma.user.findFirst({ where: { role: "CITIZEN" }, include: { rewardHistory: { orderBy: { createdAt: "desc" }, take: 20 } } });

  // Get anonymous identity
  const anonymousId = citizen
    ? await prisma.anonymousIdentity.findUnique({ where: { userId: citizen.id } })
    : null;

  const complaints = await prisma.complaint.findMany({
    where: { citizenId: citizen?.id },
    include: { department: true, citizen: true, anonymous: true },
    orderBy: [{ priorityScore: "desc" }, { createdAt: "desc" }]
  });
  const notifications = await prisma.notification.findMany({ where: { userId: citizen?.id }, orderBy: { createdAt: "desc" }, take: 5 });
  const solved = complaints.filter((c) => ["VERIFIED", "CLOSED"].includes(c.status)).length;

  // Fetch work-in-progress items for the citizen's complaints that have been assigned via tender
  const progressItems = await prisma.$queryRawUnsafe<Array<{
    complaintId: string; complaintTitle: string; complaintDescription: string | null;
    complaintImageUrl: string | null; complaintAddress: string; complaintWard: string;
    complaintIssueType: string; complaintPriorityLevel: string; complaintPriorityScore: number;
    complaintStatus: string; complaintLatitude: number; complaintLongitude: number;
    complaintCreatedAt: string; complaintDeptName: string | null;
    workerName: string | null; bidAmount: number | null; totalTiming: number | null; assignedAt: string | null;
  }>>(`
    SELECT 
      c.id as complaintId, c.title as complaintTitle, c.description as complaintDescription,
      c.imageUrl as complaintImageUrl, c.address as complaintAddress, c.ward as complaintWard,
      c.issueType as complaintIssueType, c.priorityLevel as complaintPriorityLevel,
      c.priorityScore as complaintPriorityScore, c.status as complaintStatus,
      c.latitude as complaintLatitude, c.longitude as complaintLongitude,
      c.createdAt as complaintCreatedAt, d.name as complaintDeptName,
      u.name as workerName, b.totalCost as bidAmount, b.totalTiming, t.updatedAt as assignedAt
    FROM Tender t
    JOIN Complaint c ON c.id = t.complaintId
    JOIN Bid b ON b.id = t.assignedBidId
    JOIN Worker w ON w.id = b.workerId
    JOIN User u ON u.id = w.userId
    LEFT JOIN Department d ON d.id = c.departmentId
    WHERE t.status = 'ASSIGNED' AND c.citizenId = ?
    ORDER BY t.updatedAt DESC
  `, citizen?.id || "");

  const progressMapped = progressItems.map((p: any) => ({
    complaintId: p.complaintId,
    complaintTitle: p.complaintTitle,
    complaintDescription: p.complaintDescription,
    complaintImageUrl: p.complaintImageUrl,
    complaintAddress: p.complaintAddress,
    complaintWard: p.complaintWard,
    complaintIssueType: p.complaintIssueType,
    complaintPriorityLevel: p.complaintPriorityLevel,
    complaintPriorityScore: p.complaintPriorityScore,
    complaintStatus: p.complaintStatus,
    complaintLatitude: Number(p.complaintLatitude),
    complaintLongitude: Number(p.complaintLongitude),
    complaintCreatedAt: typeof p.complaintCreatedAt === 'string' ? p.complaintCreatedAt : new Date(p.complaintCreatedAt).toISOString(),
    complaintDeptName: p.complaintDeptName,
    workerName: p.workerName,
    bidAmount: p.bidAmount,
    totalTiming: p.totalTiming,
    assignedAt: typeof p.assignedAt === 'string' ? p.assignedAt : new Date(p.assignedAt).toISOString(),
  }));

  // Calculate reward statistics
  const totalPoints = citizen?.rewardPoints ?? 0;
  const rewardHistory = citizen?.rewardHistory ?? [];

  // Achievement badges
  const badgeFirstReport = complaints.length >= 1 ? "First Report Submitted" : null;
  const badgeFiveReports = complaints.length >= 5 ? "Active Citizen (5+ Reports)" : null;
  const badgeFirstSolved = solved >= 1 ? "First Issue Resolved" : null;
  const badgeFiveSolved = solved >= 5 ? "Community Champion (5+ Solved)" : null;
  const badgeHundredPoints = totalPoints >= 100 ? "Century Club (100+ Points)" : null;
  const badges = [badgeFirstReport, badgeFiveReports, badgeFirstSolved, badgeFiveSolved, badgeHundredPoints].filter(Boolean);

  return (
    <AppShell
      role={`Citizen${anonymousId ? ` — ${anonymousId.uid}` : ""}`}
      actions={
        <>
          <ButtonLink href="/citizen/account"><UserCog size={18} /> My Account</ButtonLink>
          <ButtonLink href="#report"><Plus size={18} /> Report</ButtonLink>
        </>
      }
    >
      <section className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Total Complaints" value={complaints.length} icon="bot" detail="AI analyzed reports" />
        <StatCard label="Solved" value={solved} icon="check-circle-2" tone="green" />
        <StatCard label="Pending" value={complaints.length - solved} icon="clock" tone="amber" />
        <StatCard label="AI Verified" value={complaints.filter((c) => c.status === "VERIFIED").length} icon="shield-check" tone="blue" />
        <StatCard label="Reward Points" value={totalPoints} icon="trophy" tone="violet" />
      </section>

      {/* Work in Progress Section */}
      <section className="mt-6">
        <CitizenProgress items={progressMapped} />
      </section>

      {/* Rewards & Badges Section */}
      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        {/* Reward History */}
        <Card>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-600">
              <Trophy size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Reward History</h2>
              <p className="text-xs text-slate-500">Points earned from resolved complaints</p>
            </div>
          </div>
          {rewardHistory.length > 0 ? (
            <div className="grid gap-2.5">
              {rewardHistory.map((reward) => (
                <div key={reward.id} className="rounded-xl bg-gradient-to-r from-amber-50 to-amber-50/50 p-3.5 transition-all hover:from-amber-100 hover:to-amber-100/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-sm font-bold text-amber-700">+{reward.points}</span>
                      <p className="text-sm font-semibold text-amber-900">{reward.reason}</p>
                    </div>
                    <p className="text-xs text-amber-500">
                      {new Date(reward.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="trophy" title="No rewards yet" description="Submit reports and get them resolved to earn points!" />
          )}
        </Card>

        {/* Achievement Badges */}
        <Card>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-violet-600">
              <Award size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Achievements</h2>
              <p className="text-xs text-slate-500">Badges earned for your contributions</p>
            </div>
          </div>
          {badges.length > 0 ? (
            <div className="grid gap-2.5">
              {badges.map((badge) => (
                <div key={badge} className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 p-3.5 transition-all hover:from-violet-100 hover:to-purple-100">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-violet-100 text-violet-600">
                    <Star size={20} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-violet-900">{badge}</p>
                    <p className="text-xs text-violet-600">Badge earned for your contribution</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon="award" title="No achievements yet" description="Start reporting issues to earn badges!" />
          )}
        </Card>
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <Card>
          <CitizenComplaintList complaints={complaints} />
        </Card>
        <Card>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-600">
              <Bell size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Notifications</h2>
              <p className="text-xs text-slate-500">Updates on your reports</p>
            </div>
          </div>
          <div className="grid gap-3">
            {notifications.length > 0 ? (
              notifications.map((note) => (
                <div key={note.id} className="flex gap-3 rounded-xl bg-slate-50 p-3.5 transition-all hover:bg-slate-100">
                  <Bell className="mt-0.5 shrink-0 text-blue-600" size={18} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{note.title}</p>
                    <p className="text-sm text-slate-500">{note.message}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 text-center">
                <Bell size={24} className="mx-auto mb-2 text-slate-300" />
                No notifications yet
              </div>
            )}
            <div className="rounded-xl bg-gradient-to-r from-emerald-50 to-white p-4 text-sm text-emerald-900 border border-emerald-100">
              <Sparkles className="mb-2" size={20} />
              Nearby issues and AI assistant are connected to the same complaint intelligence layer.
            </div>
          </div>
        </Card>
      </section>
      <section id="report" className="mt-6">
        <ReportForm />
      </section>
    </AppShell>
  );
}
