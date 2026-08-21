import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

function generateAnonymousId(): string {
  // Format: UA-XXXXXX (e.g., UA-7X4K92)
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "UA-";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function POST(request: Request) {
  try {
    const { name, email, phone, password, profilePhoto, role } = await request.json();

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    // Validate role
    const validRoles = ["CITIZEN", "WORKER", "MUNICIPALITY", "GOVERNMENT"];
    const userRole = validRoles.includes(role) ? role : "CITIZEN";

    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    // In production, use bcrypt: await bcrypt.hash(password, 10)
    const hashedPassword = password;

    // Get first municipality as default
    const municipality = await prisma.municipality.findFirst();

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        profilePhoto: profilePhoto || null,
        role: userRole as any,
        rewardPoints: 0,
        municipalityId: municipality?.id || null,
      },
    });

    // Create role-specific records
    let anonymousUid: string | null = null;
    
    if (userRole === "CITIZEN") {
      anonymousUid = generateAnonymousId();
      let attempts = 0;
      while (await prisma.anonymousIdentity.findUnique({ where: { uid: anonymousUid } })) {
        anonymousUid = generateAnonymousId();
        attempts++;
        if (attempts > 10) break;
      }

      await prisma.anonymousIdentity.create({
        data: {
          uid: anonymousUid,
          userId: user.id,
        },
      });
    } else if (userRole === "WORKER") {
      // Create a Worker profile for the registered user
      // Find the first department in the user's municipality as default
      const firstDepartment = await prisma.department.findFirst({
        where: { municipalityId: municipality?.id },
      });

      await prisma.worker.create({
        data: {
          userId: user.id,
          departmentId: firstDepartment?.id || "",
          municipalityId: municipality?.id || "",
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
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        anonymousId: anonymousUid,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
