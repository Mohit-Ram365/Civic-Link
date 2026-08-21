import "dotenv/config";
import { ComplaintStatus, PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

const citizenEmail = process.env.SEED_CITIZEN_EMAIL;
if (!citizenEmail) throw new Error("Missing SEED_CITIZEN_EMAIL in .env");

const emailDomain = process.env.DEMO_EMAIL_DOMAIN;
if (!emailDomain) throw new Error("Missing DEMO_EMAIL_DOMAIN in .env");

const municipalityName = "Bhubaneswar Smart Municipality";

const makeSvgDataUrl = (title: string, bg: string, fg: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg}" />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
      </defs>
      <rect width="960" height="640" fill="url(#g)" />
      <rect x="80" y="80" width="800" height="480" rx="40" fill="rgba(255,255,255,0.72)" />
      <text x="120" y="210" fill="${fg}" font-family="Arial, sans-serif" font-size="54" font-weight="700">${title}</text>
      <text x="120" y="280" fill="#334155" font-family="Arial, sans-serif" font-size="28">UrbanPulse AI sample report</text>
      <text x="120" y="350" fill="#64748b" font-family="Arial, sans-serif" font-size="22">Citizen issue evidence</text>
    </svg>
  `)}`;

const sampleReports = [
  {
    title: "Deep pothole near KIIT Square",
    description: "A wide pothole has formed on the left lane and is collecting rainwater, causing wheel damage and traffic slowing during peak hours.",
    issueType: "Road Pothole",
    departmentName: "Road Department",
    ward: "Ward 12",
    address: "KIIT Square, Bhubaneswar",
    status: ComplaintStatus.CLOSED,
    priorityLevel: "HIGH",
    priorityScore: 91,
    confidence: 96,
    estimatedCost: 18000,
    estimatedRepairHours: 24,
    publicSafetyRisk: 8,
    sensitiveLocation: true,
    imageUrl: makeSvgDataUrl("Pothole", "#dbeafe", "#1d4ed8"),
    afterImageUrl: makeSvgDataUrl("Repaired Road", "#dcfce7", "#047857"),
    latitude: 20.3555,
    longitude: 85.8197,
    createdAt: new Date("2026-07-20T09:10:00.000Z"),
    workflow: {
      workerEmail: `rajesh@${emailDomain}`,
      bidAmount: 18000,
      materialCost: 12000,
      workerCost: 6000,
      totalTiming: 24,
      taskStatus: ComplaintStatus.REPAIR_SUBMITTED,
      taskNotes: "Patchwork completed and road reopened.",
      rewardPoints: 15,
      rewardReason: "Resolved road hazard",
    },
  },
  {
    title: "Non-working streetlight at Unit 8 market",
    description: "The main lamp near the market entrance has been out for several nights, leaving the footpath dark after 7 PM.",
    issueType: "Electrical Fault",
    departmentName: "Electrical Department",
    ward: "Ward 27",
    address: "Unit 8 Market Road, Bhubaneswar",
    status: ComplaintStatus.CLOSED,
    priorityLevel: "MEDIUM",
    priorityScore: 78,
    confidence: 93,
    estimatedCost: 9000,
    estimatedRepairHours: 12,
    publicSafetyRisk: 6,
    sensitiveLocation: false,
    imageUrl: makeSvgDataUrl("Streetlight", "#ede9fe", "#6d28d9"),
    afterImageUrl: makeSvgDataUrl("Streetlight Fixed", "#d1fae5", "#047857"),
    latitude: 20.2948,
    longitude: 85.8249,
    createdAt: new Date("2026-07-21T14:25:00.000Z"),
    workflow: {
      workerEmail: `sunita@${emailDomain}`,
      bidAmount: 9000,
      materialCost: 5000,
      workerCost: 4000,
      totalTiming: 12,
      taskStatus: ComplaintStatus.REPAIR_SUBMITTED,
      taskNotes: "Lamp replaced and wiring tested.",
      rewardPoints: 12,
      rewardReason: "Resolved electrical fault",
    },
  },
  {
    title: "Drain overflowing beside the community clinic",
    description: "Water is backing up into the roadside drain and spilling onto the lane after evening showers.",
    issueType: "Drainage Overflow",
    departmentName: "Drainage Department",
    ward: "Ward 09",
    address: "Community Clinic Lane, Bhubaneswar",
    status: ComplaintStatus.CLOSED,
    priorityLevel: "HIGH",
    priorityScore: 84,
    confidence: 94,
    estimatedCost: 14500,
    estimatedRepairHours: 18,
    publicSafetyRisk: 7,
    sensitiveLocation: false,
    imageUrl: makeSvgDataUrl("Drain Overflow", "#cffafe", "#0f766e"),
    afterImageUrl: makeSvgDataUrl("Drain Cleared", "#dcfce7", "#15803d"),
    latitude: 20.3072,
    longitude: 85.8431,
    createdAt: new Date("2026-07-22T08:40:00.000Z"),
    workflow: {
      workerEmail: `worker5@${emailDomain}`,
      bidAmount: 14500,
      materialCost: 9500,
      workerCost: 5000,
      totalTiming: 18,
      taskStatus: ComplaintStatus.REPAIR_SUBMITTED,
      taskNotes: "Drain cleared and silt removed.",
      rewardPoints: 18,
      rewardReason: "Resolved drainage issue",
    },
  },
  {
    title: "Low water pressure in Saheed Nagar block",
    description: "Water pressure has dropped sharply for the last two days and upper floors are not receiving adequate supply.",
    issueType: "Water Leakage",
    departmentName: "Water Department",
    ward: "Ward 18",
    address: "Saheed Nagar Block A, Bhubaneswar",
    status: ComplaintStatus.IN_PROGRESS,
    priorityLevel: "MEDIUM",
    priorityScore: 71,
    confidence: 90,
    estimatedCost: 11000,
    estimatedRepairHours: 16,
    publicSafetyRisk: 5,
    sensitiveLocation: false,
    imageUrl: makeSvgDataUrl("Water Supply", "#e0f2fe", "#0369a1"),
    latitude: 20.2921,
    longitude: 85.8528,
    createdAt: new Date("2026-07-23T11:15:00.000Z"),
    workflow: {
      workerEmail: `priya@${emailDomain}`,
      bidAmount: 11000,
      materialCost: 7000,
      workerCost: 4000,
      totalTiming: 16,
      taskStatus: ComplaintStatus.IN_PROGRESS,
      taskNotes: "Valve inspection in progress.",
      rewardPoints: 0,
      rewardReason: null,
    },
  },
  {
    title: "Garbage pile-up near the Patia bus stop",
    description: "Waste has not been cleared for a few days and is attracting stray animals around the bus stop area.",
    issueType: "Garbage Overflow",
    departmentName: "Sanitation Department",
    ward: "Ward 05",
    address: "Patia Bus Stop, Bhubaneswar",
    status: ComplaintStatus.IN_PROGRESS,
    priorityLevel: "HIGH",
    priorityScore: 76,
    confidence: 92,
    estimatedCost: 7800,
    estimatedRepairHours: 10,
    publicSafetyRisk: 6,
    sensitiveLocation: false,
    imageUrl: makeSvgDataUrl("Garbage", "#ffedd5", "#c2410c"),
    latitude: 20.3478,
    longitude: 85.8034,
    createdAt: new Date("2026-07-23T16:05:00.000Z"),
    workflow: {
      workerEmail: `amit@${emailDomain}`,
      bidAmount: 7800,
      materialCost: 4500,
      workerCost: 3300,
      totalTiming: 10,
      taskStatus: ComplaintStatus.IN_PROGRESS,
      taskNotes: "Sanitation pickup scheduled for evening shift.",
      rewardPoints: 0,
      rewardReason: null,
    },
  },
  {
    title: "Broken footpath slab near Janpath",
    description: "A slab has shifted upward on the footpath, creating a tripping risk for walkers and older residents.",
    issueType: "Footpath Damage",
    departmentName: "Road Department",
    ward: "Ward 15",
    address: "Janpath Road, Bhubaneswar",
    status: ComplaintStatus.AI_ANALYZED,
    priorityLevel: "MEDIUM",
    priorityScore: 63,
    confidence: 88,
    estimatedCost: 6200,
    estimatedRepairHours: 8,
    publicSafetyRisk: 5,
    sensitiveLocation: false,
    imageUrl: makeSvgDataUrl("Footpath", "#f1f5f9", "#334155"),
    latitude: 20.3009,
    longitude: 85.8217,
    createdAt: new Date("2026-07-24T07:45:00.000Z"),
  },
  {
    title: "Irregular water supply in Old Town lane",
    description: "The lane has been receiving water intermittently and the supply cuts off before containers are filled.",
    issueType: "Water Supply",
    departmentName: "Water Department",
    ward: "Ward 22",
    address: "Old Town Lane, Bhubaneswar",
    status: ComplaintStatus.AI_ANALYZED,
    priorityLevel: "LOW",
    priorityScore: 54,
    confidence: 86,
    estimatedCost: 5400,
    estimatedRepairHours: 6,
    publicSafetyRisk: 3,
    sensitiveLocation: false,
    imageUrl: makeSvgDataUrl("Water Supply", "#dbeafe", "#1d4ed8"),
    latitude: 20.2487,
    longitude: 85.8336,
    createdAt: new Date("2026-07-24T13:30:00.000Z"),
  },
  {
    title: "Short-circuit smell near the Acharya Vihar pole",
    description: "Residents noticed a burnt wire smell around the pole box and want it checked before the evening load increases.",
    issueType: "Electrical Fault",
    departmentName: "Electrical Department",
    ward: "Ward 11",
    address: "Acharya Vihar Main Road, Bhubaneswar",
    status: ComplaintStatus.AI_ANALYZED,
    priorityLevel: "HIGH",
    priorityScore: 67,
    confidence: 91,
    estimatedCost: 8600,
    estimatedRepairHours: 10,
    publicSafetyRisk: 7,
    sensitiveLocation: false,
    imageUrl: makeSvgDataUrl("Electrical Fault", "#ede9fe", "#7c3aed"),
    latitude: 20.3154,
    longitude: 85.8271,
    createdAt: new Date("2026-07-24T18:20:00.000Z"),
  },
];

async function ensureWorkerProfile(email: string, departmentName: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error(`Worker user not found for ${email}`);
  }

  const department = await prisma.department.findFirst({
    where: { name: departmentName, municipality: { name: municipalityName } },
  });
  if (!department) {
    throw new Error(`Department not found: ${departmentName}`);
  }

  const existingWorker = await prisma.worker.findUnique({ where: { userId: user.id } });
  if (existingWorker) {
    return existingWorker;
  }

  return prisma.worker.create({
    data: {
      userId: user.id,
      departmentId: department.id,
      municipalityId: user.municipalityId || department.municipalityId,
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
      skills: departmentName,
    },
  });
}

async function main() {
  const citizen = await prisma.user.findUnique({
    where: { email: citizenEmail },
    include: { municipality: true },
  });

  if (!citizen) {
    throw new Error(`Citizen not found: ${citizenEmail}`);
  }

  const municipality = citizen.municipality
    ? citizen.municipality
    : await prisma.municipality.findFirst({ where: { id: citizen.municipalityId || undefined } });

  if (!municipality) {
    throw new Error(`Municipality not found for ${citizenEmail}`);
  }

  const departmentRows = await prisma.department.findMany({ where: { municipalityId: municipality.id } });
  const departmentMap = new Map(departmentRows.map((dept) => [dept.name, dept]));

  const anonymousIdentity =
    (await prisma.anonymousIdentity.findUnique({ where: { userId: citizen.id } })) ??
    (await prisma.anonymousIdentity.create({
      data: {
        uid: `UA-${citizen.id.slice(-6).toUpperCase()}`,
        userId: citizen.id,
      },
    }));

  const existingComplaints = await prisma.complaint.findMany({
    where: { citizenId: citizen.id },
    select: { id: true },
  });
  const existingComplaintIds = existingComplaints.map((c) => c.id);

  if (existingComplaintIds.length > 0) {
    const existingTenders = await prisma.tender.findMany({
      where: { complaintId: { in: existingComplaintIds } },
      select: { id: true },
    });
    const existingTenderIds = existingTenders.map((t) => t.id);

    await prisma.$transaction([
      prisma.feedback.deleteMany({ where: { complaintId: { in: existingComplaintIds } } }),
      prisma.notification.deleteMany({
        where: {
          OR: [
            { complaintId: { in: existingComplaintIds } },
            { userId: citizen.id },
          ],
        },
      }),
      prisma.rewardHistory.deleteMany({ where: { complaintId: { in: existingComplaintIds } } }),
      prisma.task.deleteMany({ where: { complaintId: { in: existingComplaintIds } } }),
      prisma.tender.updateMany({ where: { complaintId: { in: existingComplaintIds } }, data: { assignedBidId: null } }),
      prisma.bid.deleteMany({ where: { tenderId: { in: existingTenderIds } } }),
      prisma.tender.deleteMany({ where: { complaintId: { in: existingComplaintIds } } }),
      prisma.aIReport.deleteMany({ where: { complaintId: { in: existingComplaintIds } } }),
      prisma.complaint.deleteMany({ where: { id: { in: existingComplaintIds } } }),
    ]);
  }

  const workerProfiles = {
    road: await ensureWorkerProfile(`rajesh@${emailDomain}`, "Road Department"),
    water: await ensureWorkerProfile(`priya@${emailDomain}`, "Water Department"),
    sanitation: await ensureWorkerProfile(`amit@${emailDomain}`, "Sanitation Department"),
    electrical: await ensureWorkerProfile(`sunita@${emailDomain}`, "Electrical Department"),
    drainage: await ensureWorkerProfile(`worker5@${emailDomain}`, "Drainage Department"),
  };

  let rewardTotal = 0;

  for (const report of sampleReports) {
    const department = departmentMap.get(report.departmentName);
    if (!department) {
      throw new Error(`Missing department for ${report.departmentName}`);
    }

    const complaint = await prisma.complaint.create({
      data: {
        title: report.title,
        description: report.description,
        imageUrl: report.imageUrl,
        beforeImageUrl: report.imageUrl,
        afterImageUrl: report.afterImageUrl || null,
        latitude: report.latitude,
        longitude: report.longitude,
        address: report.address,
        ward: report.ward,
        issueType: report.issueType,
        status: report.status,
        priorityLevel: report.priorityLevel as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
        priorityScore: report.priorityScore,
        reportCount: 1,
        confidence: report.confidence,
        estimatedCost: report.estimatedCost,
        estimatedRepairHours: report.estimatedRepairHours,
        aiReasoning: `Sample issue seeded for ${citizenEmail}. Priority reflects the visible severity and public safety context.`,
        sensitiveLocation: report.sensitiveLocation,
        publicSafetyRisk: report.publicSafetyRisk,
        officerOverride: 0,
        citizenId: citizen.id,
        anonymousId: anonymousIdentity.id,
        departmentId: department.id,
        municipalityId: municipality.id,
        createdAt: report.createdAt,
        aiReport: {
          create: {
            rawJson: JSON.stringify({
              issueType: report.issueType,
              priorityLevel: report.priorityLevel,
              priorityScore: report.priorityScore,
              confidence: report.confidence,
              estimatedCost: report.estimatedCost,
              estimatedRepairHours: report.estimatedRepairHours,
              recommendedDepartment: report.departmentName,
              reasoning: `Sample issue seeded for ${citizenEmail}.`,
              publicSafetyRisk: report.publicSafetyRisk,
              sensitiveLocation: report.sensitiveLocation,
            }),
            model: "sample-seed",
            recommendation: `Route to ${report.departmentName}`,
          },
        },
        notifications: {
          create: {
            userId: citizen.id,
            title: report.status === ComplaintStatus.CLOSED ? "Issue completed" : report.status === ComplaintStatus.IN_PROGRESS ? "Issue in progress" : "Issue reported",
            message: `${report.title} has been seeded as ${report.status.replaceAll("_", " ").toLowerCase()}.`,
            type: "COMPLAINT",
          },
        },
      },
    });

    if (report.workflow) {
      const worker =
        report.departmentName === "Road Department"
          ? workerProfiles.road
          : report.departmentName === "Water Department"
            ? workerProfiles.water
            : report.departmentName === "Sanitation Department"
              ? workerProfiles.sanitation
              : report.departmentName === "Electrical Department"
                ? workerProfiles.electrical
                : workerProfiles.drainage;

      const tender = await prisma.tender.create({
        data: {
          complaintId: complaint.id,
          municipalityId: municipality.id,
          status: "ASSIGNED",
        },
      });

      const bid = await prisma.bid.create({
        data: {
          tenderId: tender.id,
          workerId: worker.id,
          materialCost: report.workflow.materialCost,
          workerCost: report.workflow.workerCost,
          totalCost: report.workflow.bidAmount,
          totalTiming: report.workflow.totalTiming,
          notes: report.workflow.taskNotes,
          status: "ACCEPTED",
        },
      });

      await prisma.tender.update({
        where: { id: tender.id },
        data: { assignedBidId: bid.id },
      });

      await prisma.task.create({
        data: {
          complaintId: complaint.id,
          workerId: worker.id,
          status: report.workflow.taskStatus,
          notes: report.workflow.taskNotes,
          completedAt: report.status === ComplaintStatus.CLOSED ? new Date(report.createdAt.getTime() + 1000 * 60 * 60 * 4) : null,
          createdAt: new Date(report.createdAt.getTime() + 1000 * 60 * 45),
        },
      });

      if (report.workflow.rewardPoints > 0) {
        rewardTotal += report.workflow.rewardPoints;
        await prisma.rewardHistory.create({
          data: {
            userId: citizen.id,
            complaintId: complaint.id,
            points: report.workflow.rewardPoints,
            reason: report.workflow.rewardReason || "Resolved complaint",
          },
        });
      }
    }
  }

  await prisma.user.update({
    where: { id: citizen.id },
    data: { rewardPoints: rewardTotal },
  });

  console.log(`Seeded ${sampleReports.length} complaints for ${citizenEmail}.`);
  console.log(`Citizen anonymous ID: ${anonymousIdentity.uid}`);
  console.log(`Reward points total: ${rewardTotal}`);
  console.log(`Worker profiles ready: ${Object.values(workerProfiles).length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
