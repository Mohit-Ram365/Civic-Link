import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { complaintId } = await request.json();
    if (!complaintId) return NextResponse.json({ error: "complaintId is required" }, { status: 400 });

    // Check if complaint exists and already has a tender
    const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });
    if (!complaint) return NextResponse.json({ error: "Complaint not found" }, { status: 404 });

    // Check for existing tender via raw query to avoid TS stale client issue
    const existing = await prisma.$queryRawUnsafe<Array<{ id: string }>>(
      "SELECT id FROM Tender WHERE complaintId = ?", complaintId
    );
    if (existing.length > 0) {
      return NextResponse.json({ error: "Tender already exists for this complaint" }, { status: 409 });
    }

    const tender = await prisma.tender.create({
      data: {
        complaintId: complaint.id,
        municipalityId: complaint.municipalityId,
        status: "OPEN"
      }
    });

    return NextResponse.json({ tender });
  } catch (error) {
    console.error("Error creating tender:", error);
    return NextResponse.json({ error: "Failed to create tender" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const tenders = await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
      `SELECT t.*, c.title as complaintTitle, c.issueType, c.priorityLevel, c.address, c.ward,
              c.description as complaintDescription, c.imageUrl as complaintImageUrl,
              d.name as departmentName, u.name as citizenName
       FROM Tender t
       LEFT JOIN Complaint c ON c.id = t.complaintId
       LEFT JOIN Department d ON d.id = c.departmentId
       LEFT JOIN User u ON u.id = c.citizenId
       ORDER BY t.createdAt DESC`
    );

    // Get bids for all tenders
    const tenderIds = tenders.map((t: any) => t.id);
    const bids = tenderIds.length > 0
      ? await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
          `SELECT b.*, w.id as workerId, w.performance, w.projectsDone, w.bio, w.skills,
                  u.name as workerName, u.email as workerEmail
           FROM Bid b
           LEFT JOIN Worker w ON w.id = b.workerId
           LEFT JOIN User u ON u.id = w.userId
           WHERE b.tenderId IN (${tenderIds.map(() => "?").join(",")})
           ORDER BY b.totalCost ASC`,
          ...tenderIds
        )
      : [];

    // Get assigned bids
    const assignedBids = tenderIds.length > 0
      ? await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
          `SELECT t.id as tenderId, b.id as bidId, b.totalCost, u.name as workerName
           FROM Tender t
           LEFT JOIN Bid b ON b.id = t.assignedBidId
           LEFT JOIN Worker w ON w.id = b.workerId
           LEFT JOIN User u ON u.id = w.userId
           WHERE t.id IN (${tenderIds.map(() => "?").join(",")}) AND t.assignedBidId IS NOT NULL`,
          ...tenderIds
        )
      : [];

    const result = tenders.map((t: any) => {
      const tenderBids = bids
        .filter((b: any) => b.tenderId === t.id)
        .map((b: any) => ({
          id: b.id,
          materialCost: b.materialCost,
          workerCost: b.workerCost,
          totalCost: b.totalCost,
          totalTiming: b.totalTiming,
          notes: b.notes,
          status: b.status,
          createdAt: b.createdAt,
          worker: {
            id: b.workerId,
            user: { name: b.workerName, email: b.workerEmail },
            performance: b.performance,
            projectsDone: b.projectsDone,
            bio: b.bio,
            skills: b.skills
          }
        }));
      const assigned = assignedBids.find((a: any) => a.tenderId === t.id);

      return {
        id: t.id,
        status: t.status,
        complaintId: t.complaintId,
        createdAt: t.createdAt,
        complaint: {
          id: t.complaintId,
          title: t.complaintTitle,
          issueType: t.issueType,
          priorityLevel: t.priorityLevel,
          address: t.address,
          ward: t.ward,
          description: t.complaintDescription,
          imageUrl: t.complaintImageUrl,
          department: { name: t.departmentName },
          citizen: { name: t.citizenName }
        },
        bids: tenderBids,
        assignedBid: assigned ? {
          id: assigned.bidId,
          totalCost: assigned.totalCost,
          worker: { user: { name: assigned.workerName } }
        } : null
      };
    });

    return NextResponse.json({ tenders: result });
  } catch (error) {
    console.error("Error fetching tenders:", error);
    return NextResponse.json({ error: "Failed to fetch tenders" }, { status: 500 });
  }
}