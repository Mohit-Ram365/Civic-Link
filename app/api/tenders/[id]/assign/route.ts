import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { bidId } = await request.json();

    const tenders = await prisma.$queryRawUnsafe<Array<{ id: string; status: string; complaintId: string }>>(
      "SELECT id, status, complaintId FROM Tender WHERE id = ?", id
    );
    if (tenders.length === 0) return NextResponse.json({ error: "Tender not found" }, { status: 404 });
    const tender = tenders[0];
    if (tender.status !== "OPEN") return NextResponse.json({ error: "Tender is already assigned or closed" }, { status: 400 });

    // Get the bid with worker info
    const bids = await prisma.$queryRawUnsafe<Array<{
      id: string; workerId: string; totalCost: number;
      workerUserId: string; workerName: string;
    }>>(
      `SELECT b.id, b.workerId, b.totalCost, u.id as workerUserId, u.name as workerName
       FROM Bid b
       JOIN Worker w ON w.id = b.workerId
       JOIN User u ON u.id = w.userId
       WHERE b.id = ?`, bidId
    );
    if (bids.length === 0) return NextResponse.json({ error: "Bid not found" }, { status: 404 });
    const bid = bids[0];

    // Update tender
    await prisma.$executeRawUnsafe(
      "UPDATE Tender SET status = 'ASSIGNED', assignedBidId = ? WHERE id = ?",
      bidId, id
    );

    // Update complaint status to ASSIGNED
    await prisma.$executeRawUnsafe(
      "UPDATE Complaint SET status = 'ASSIGNED' WHERE id = ?",
      tender.complaintId
    );

    // Create a Task record so the worker sees it in their "Processing" panel
    // Check if a Task already exists for this complaint
    const existingTasks = await prisma.$queryRawUnsafe<Array<{ id: string }>>(
      "SELECT id FROM Task WHERE complaintId = ?", tender.complaintId
    );
    if (existingTasks.length === 0) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO Task (id, complaintId, workerId, status, createdAt, updatedAt)
         VALUES (?, ?, ?, 'ASSIGNED', datetime('now'), datetime('now'))`,
        crypto.randomUUID(), tender.complaintId, bid.workerId
      );

      // Update worker's projectsCurrent count
      await prisma.$executeRawUnsafe(
        "UPDATE Worker SET projectsCurrent = projectsCurrent + 1, projectsTotal = projectsTotal + 1 WHERE id = ?",
        bid.workerId
      );
    }

    // Get all bids for this tender to notify losers
    const allBids = await prisma.$queryRawUnsafe<Array<{ id: string; workerUserId: string }>>(
      `SELECT b.id, u.id as workerUserId
       FROM Bid b
       JOIN Worker w ON w.id = b.workerId
       JOIN User u ON u.id = w.userId
       WHERE b.tenderId = ?`, id
    );

    // Notify winner
    await prisma.$executeRawUnsafe(
      `INSERT INTO Notification (id, userId, complaintId, title, message, type, createdAt)
       VALUES (?, ?, ?, ?, ?, 'TENDER_ACCEPTED', datetime('now'))`,
      crypto.randomUUID(), bid.workerUserId, tender.complaintId,
      "Tender Accepted!", `Your bid of ₹${bid.totalCost.toLocaleString("en-IN")} has been accepted!`
    );

    // Notify losers
    for (const otherBid of allBids) {
      if (otherBid.id !== bidId) {
        try {
          await prisma.$executeRawUnsafe(
            `INSERT INTO Notification (id, userId, complaintId, title, message, type, createdAt)
             VALUES (?, ?, ?, ?, ?, 'TENDER_CLOSED', datetime('now'))`,
            crypto.randomUUID(), otherBid.workerUserId, tender.complaintId,
            "Tender Closed", "The tender you bid on has been assigned to another worker."
          );
        } catch { /* skip duplicates */ }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error assigning tender:", error);
    return NextResponse.json({ error: "Failed to assign tender" }, { status: 500 });
  }
}
