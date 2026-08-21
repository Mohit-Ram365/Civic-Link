import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { haversineMeters, levelFromScore } from "@/lib/priority";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const analysis = body.analysis;

    // Validate required data
    if (!analysis) {
      return NextResponse.json({ error: "Missing AI analysis data" }, { status: 400 });
    }

    // Get the actual logged-in user from cookie
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").filter(Boolean).map((c) => {
        const [key, ...val] = c.split("=");
        return [key, val.join("=")];
      })
    );
    const loggedInUserId = cookies["urbanpulse_user"];

    // Get citizen — prefer logged-in user, fall back to any citizen
    const citizen = loggedInUserId
      ? await prisma.user.findUnique({ where: { id: loggedInUserId } })
      : await prisma.user.findFirst({ where: { role: "CITIZEN" } });

    // Use municipalityId from the request body (selected by citizen in the dropdown)
    let municipality: any = null;
    if (body.municipalityId) {
      municipality = await prisma.municipality.findUnique({ where: { id: body.municipalityId } });
    }
    if (!municipality) {
      // Fallback to first municipality if not specified
      municipality = await prisma.municipality.findFirst();
    }

    if (!citizen) {
      return NextResponse.json({ error: "Citizen user not found. Please log in again." }, { status: 400 });
    }
    if (!municipality) {
      return NextResponse.json({ error: "Municipality not found. Seed municipalities first." }, { status: 400 });
    }

    // Get or create anonymous identity for this citizen
    let anonymousId = await prisma.anonymousIdentity.findUnique({
      where: { userId: citizen.id },
    });
    if (!anonymousId) {
      // Generate unique anonymous ID
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let uid = "UA-";
      for (let i = 0; i < 6; i++) uid += chars.charAt(Math.floor(Math.random() * chars.length));
      let attempts = 0;
      while (await prisma.anonymousIdentity.findUnique({ where: { uid } })) {
        uid = "UA-";
        for (let i = 0; i < 6; i++) uid += chars.charAt(Math.floor(Math.random() * chars.length));
        attempts++;
        if (attempts > 10) break;
      }
      anonymousId = await prisma.anonymousIdentity.create({
        data: { uid, userId: citizen.id },
      });
    }

    const department = await prisma.department.findFirst({
      where: { name: analysis.recommendedDepartment, municipalityId: municipality.id },
    });

    const nearby = await prisma.complaint.findMany({
      where: { issueType: analysis.issueType, municipalityId: municipality.id },
      take: 30,
    });
    const duplicate = nearby.find((complaint) =>
      haversineMeters(
        { latitude: complaint.latitude, longitude: complaint.longitude },
        { latitude: Number(body.latitude), longitude: Number(body.longitude) }
      ) <= 100
    );

    if (duplicate) {
      const updated = await prisma.complaint.update({
        where: { id: duplicate.id },
        data: {
          reportCount: { increment: 1 },
          priorityScore: Math.min(100, duplicate.priorityScore + 4),
          priorityLevel: levelFromScore(Math.min(100, duplicate.priorityScore + 4)),
          duplicateGroupId: duplicate.duplicateGroupId ?? duplicate.id
        }
      });
      return NextResponse.json({ complaint: updated, duplicate: true });
    }

    // Handle image: if it's a base64 data URL, store it directly
    const imageUrl = body.imageBase64?.startsWith("data:") ? body.imageBase64 : null;

    const complaint = await prisma.complaint.create({
      data: {
        title: body.title?.trim() || analysis.issueType || "Untitled Issue",
        description: body.description || null,
        imageUrl: imageUrl,
        latitude: Number(body.latitude) || 0,
        longitude: Number(body.longitude) || 0,
        address: body.address?.trim() || "Citizen selected location",
        ward: body.address?.match(/Ward\s+\d+/i)?.[0] ?? "Ward 14",
        issueType: analysis.issueType || "Unknown",
        status: "AI_ANALYZED",
        priorityLevel: analysis.priorityLevel || "MEDIUM",
        priorityScore: Number(analysis.priorityScore) || 50,
        confidence: Number(analysis.confidence) || 70,
        estimatedCost: Number(analysis.estimatedCost) || 5000,
        estimatedRepairHours: Number(analysis.estimatedRepairHours) || 48,
        aiReasoning: analysis.reasoning || "AI analysis completed.",
        sensitiveLocation: Boolean(analysis.sensitiveLocation),
        publicSafetyRisk: Number(analysis.publicSafetyRisk) || 5,
        citizenId: citizen.id,
        anonymousId: anonymousId.id,
        departmentId: department?.id,
        municipalityId: municipality.id,
        aiReport: {
          create: {
            rawJson: JSON.stringify(analysis),
            model: "groq-vision-or-fallback",
            recommendation: `Assign to ${analysis.recommendedDepartment || "appropriate department"} within ${analysis.estimatedRepairHours || 48} hours.`
          }
        },
        notifications: {
          create: {
            userId: citizen.id,
            title: "Complaint submitted",
            message: `${analysis.issueType || "Issue"} entered the AI priority queue for ${municipality.name} with score ${analysis.priorityScore || 50}.`,
            type: "COMPLAINT"
          }
        }
      }
    });

    return NextResponse.json({ complaint, duplicate: false });
  } catch (error) {
    console.error("Complaint submission error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to submit complaint" },
      { status: 500 }
    );
  }
}