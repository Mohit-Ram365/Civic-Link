import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { materialCost, workerCost, totalTiming, notes } = await request.json();

    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").filter(Boolean).map((c) => {
        const [key, ...val] = c.split("=");
        return [key, val.join("=")];
      })
    );
    const userId = cookies["urbanpulse_user"];
    if (!userId) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

    // Get worker via raw query
    let workers = await prisma.$queryRawUnsafe<Array<{ id: string }>>(
      "SELECT id FROM Worker WHERE userId = ?", userId
    );
    
    // Auto-create Worker profile if missing (for users who registered before the fix)
    if (workers.length === 0) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, municipalityId: true },
      });
      if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
      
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
        },
      });
      
      workers = await prisma.$queryRawUnsafe<Array<{ id: string }>>(
        "SELECT id FROM Worker WHERE userId = ?", userId
      );
      if (workers.length === 0) return NextResponse.json({ error: "Failed to create worker profile" }, { status: 500 });
    }
    
    const workerId = workers[0].id;

    // Check tender exists and is open
    const tenders = await prisma.$queryRawUnsafe<Array<{ id: string; status: string }>>(
      "SELECT id, status FROM Tender WHERE id = ?", id
    );
    if (tenders.length === 0) return NextResponse.json({ error: "Tender not found" }, { status: 404 });
    if (tenders[0].status !== "OPEN") return NextResponse.json({ error: "Tender is not open for bids" }, { status: 400 });

    // Check existing bid
    const existingBids = await prisma.$queryRawUnsafe<Array<{ id: string }>>(
      "SELECT id FROM Bid WHERE tenderId = ? AND workerId = ?", id, workerId
    );
    if (existingBids.length > 0) {
      return NextResponse.json({ error: "You already submitted a bid for this tender" }, { status: 409 });
    }

    const totalCost = Number(materialCost) + Number(workerCost);
    await prisma.$executeRawUnsafe(
      `INSERT INTO Bid (id, tenderId, workerId, materialCost, workerCost, totalCost, totalTiming, notes, status, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', datetime('now'))`,
      crypto.randomUUID(), id, workerId, Number(materialCost), Number(workerCost), totalCost, Number(totalTiming), notes || null
    );

    return NextResponse.json({ success: true, bid: { totalCost, materialCost: Number(materialCost), workerCost: Number(workerCost), totalTiming: Number(totalTiming) } });
  } catch (error) {
    console.error("Error creating bid:", error);
    return NextResponse.json({ error: "Failed to submit bid" }, { status: 500 });
  }
}