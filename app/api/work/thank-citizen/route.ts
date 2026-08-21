import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const { complaintId, message } = await request.json();

    if (!complaintId || !message) {
      return NextResponse.json({ error: "complaintId and message are required" }, { status: 400 });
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

    // Get sender name - could be a Worker or a Municipality user
    let senderName: string;

    // Try to find as Worker first
    const workers = await prisma.$queryRawUnsafe<Array<{ name: string }>>(
      `SELECT u.name FROM Worker w JOIN User u ON u.id = w.userId WHERE w.userId = ?`,
      userId
    );
    if (workers.length > 0) {
      senderName = workers[0].name;
    } else {
      // Fallback: get the user's name directly (municipality or other roles)
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true }
      });
      if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
      senderName = user.name;
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
      select: { citizenId: true, title: true }
    });
    if (!complaint) return NextResponse.json({ error: "Complaint not found" }, { status: 404 });

    // Give reward points to citizen
    await prisma.user.update({
      where: { id: complaint.citizenId },
      data: { rewardPoints: { increment: 10 } }
    });

    // Record reward history with complaint reference
    await prisma.rewardHistory.create({
      data: {
        userId: complaint.citizenId,
        complaintId: complaintId,
        points: 10,
        reason: `🙏 Thanked by ${senderName} for "${complaint.title}"`
      }
    });

    // Send notification to citizen
    await prisma.$executeRawUnsafe(
      `INSERT INTO Notification (id, userId, complaintId, title, message, type, createdAt)
       VALUES (?, ?, ?, ?, ?, 'WORKER_THANKS', datetime('now'))`,
      crypto.randomUUID(),
      complaint.citizenId,
      complaintId,
      `🙏 Thank You from ${senderName}!`,
      `${message} (+10 reward points for contributing to society development!)`
    );

    return NextResponse.json({ success: true, workerName: senderName });
  } catch (error) {
    console.error("Error thanking citizen:", error);
    return NextResponse.json({ error: "Failed to send thanks" }, { status: 500 });
  }
}
