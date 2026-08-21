import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const { complaintId, imageBase64, notes } = await request.json();

    if (!complaintId || !imageBase64) {
      return NextResponse.json({ error: "complaintId and image are required" }, { status: 400 });
    }

    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").filter(Boolean).map((c) => {
        const [key, ...val] = c.split("=");
        return [key, val.join("=")];
      })
    );
    const userId = cookies["urbanpulse_user"];
    if (!userId) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

    // Get worker info
    const worker = await prisma.worker.findUnique({
      where: { userId },
      select: { id: true, userId: true, user: { select: { name: true } } }
    });
    if (!worker) return NextResponse.json({ error: "Worker not found" }, { status: 404 });
    const workers = [{ id: worker.id, userId: worker.userId, name: worker.user.name }];

    const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });
    if (!complaint) return NextResponse.json({ error: "Complaint not found" }, { status: 404 });

    // Update complaint with after image and status
    await prisma.complaint.update({
      where: { id: complaintId },
      data: {
        afterImageUrl: imageBase64.startsWith("data:") ? imageBase64 : complaint.afterImageUrl,
        status: "REPAIR_SUBMITTED"
      }
    });

    // Update or create Task with completedAt
    const existingTask = await prisma.task.findFirst({
      where: { complaintId },
      select: { id: true }
    });

    if (existingTask) {
      await prisma.$executeRawUnsafe(
        "UPDATE Task SET completedAt = datetime('now'), status = 'REPAIR_SUBMITTED' WHERE complaintId = ?",
        complaintId
      );
    } else {
      // Create a Task record for backward compatibility (items from extraAcceptedItems that lack a Task)
      await prisma.$executeRawUnsafe(
        `INSERT INTO Task (id, complaintId, workerId, completedAt, status, notes, createdAt, updatedAt)
         VALUES (?, ?, ?, datetime('now'), 'REPAIR_SUBMITTED', ?, datetime('now'), datetime('now'))`,
        crypto.randomUUID(), complaintId, workers[0].id, notes || null
      );
    }

    // Update worker stats
    await prisma.$executeRawUnsafe(
      `UPDATE Worker SET projectsDone = projectsDone + 1, projectsCurrent = MAX(0, projectsCurrent - 1), totalEarnings = totalEarnings + ? WHERE userId = ?`,
      complaint.estimatedCost, userId
    );

    // Notify municipality
    const municipalityUsers = await prisma.user.findMany({
      where: { role: "MUNICIPALITY" },
      select: { id: true },
      take: 1
    });

    if (municipalityUsers.length > 0) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO Notification (id, userId, complaintId, title, message, type, createdAt)
         VALUES (?, ?, ?, ?, ?, 'WORK_COMPLETED', datetime('now'))`,
        crypto.randomUUID(),
        municipalityUsers[0].id,
        complaintId,
        "Work Completed!",
        `Worker ${workers[0].name} has completed the work for "${complaint.title}". ${notes ? `Notes: ${notes}` : ""}`,
      );
    }

    return NextResponse.json({ success: true, workerName: workers[0].name });
  } catch (error) {
    console.error("Error completing work:", error);
    return NextResponse.json({ error: "Failed to complete work" }, { status: 500 });
  }
}
