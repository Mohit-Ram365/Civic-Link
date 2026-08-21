import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AppShell, Card } from "@/components/ui";
import { CitizenAccountForm } from "./account-form";

export default async function CitizenAccountPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("urbanpulse_user")?.value;

  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId }, include: { rewardHistory: { orderBy: { createdAt: "desc" }, take: 5 } } })
    : null;

  const anonymousId = user
    ? await prisma.anonymousIdentity.findUnique({ where: { userId: user.id } })
    : null;

  if (!user) {
    return (
      <AppShell role="Citizen">
        <Card>
          <p className="text-center text-slate-500 py-8">Please log in to view your account.</p>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell
      role={`My Account — ${anonymousId?.uid || "Citizen"}`}
      actions={
        <Link
          href="/citizen"
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/20 hover:-translate-x-0.5"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
      }
    >
      <div className="max-w-3xl mx-auto">
        <CitizenAccountForm
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            profilePhoto: user.profilePhoto,
            rewardPoints: user.rewardPoints,
            anonymousId: anonymousId?.uid || null,
            createdAt: user.createdAt.toISOString(),
          }}
          recentRewards={user.rewardHistory?.map((r: any) => ({
            points: r.points,
            reason: r.reason,
            date: r.createdAt.toISOString(),
          })) || []}
          complaintsCount={await prisma.complaint.count({ where: { citizenId: user.id } })}
          solvedCount={await prisma.complaint.count({
            where: { citizenId: user.id, status: { in: ["VERIFIED", "CLOSED"] } },
          })}
        />
      </div>
    </AppShell>
  );
}
