import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const emailDomain = process.env.DEMO_EMAIL_DOMAIN;
if (!emailDomain) throw new Error("Missing DEMO_EMAIL_DOMAIN in .env");

const targetEmail = `bhubaneswar@${emailDomain}`;

async function main() {
  const targetUser = await prisma.user.findUnique({
    where: { email: targetEmail },
    include: { municipality: true },
  });

  if (!targetUser?.municipality) {
    throw new Error(`Target municipality account not found: ${targetEmail}`);
  }

  const targetMunicipality = targetUser.municipality;
  const targetDepartments = await prisma.department.findMany({
    where: { municipalityId: targetMunicipality.id },
  });
  const departmentByName = new Map(targetDepartments.map((dept) => [dept.name, dept]));

  const complaints = await prisma.complaint.findMany({
    select: {
      id: true,
      departmentId: true,
      department: { select: { name: true } },
      municipalityId: true,
    },
  });

  const complaintIds = complaints.map((complaint) => complaint.id);
  const tenderIds = await prisma.tender.findMany({
    where: { complaintId: { in: complaintIds } },
    select: { id: true },
  });

  await prisma.$transaction(async (tx) => {
    for (const complaint of complaints) {
      const departmentName = complaint.department?.name;
      const targetDepartment = departmentName ? departmentByName.get(departmentName) : null;

      await tx.complaint.update({
        where: { id: complaint.id },
        data: {
          municipalityId: targetMunicipality.id,
          departmentId: targetDepartment?.id ?? null,
        },
      });
    }

    if (tenderIds.length > 0) {
      await tx.tender.updateMany({
        where: { id: { in: tenderIds.map((tender) => tender.id) } },
        data: { municipalityId: targetMunicipality.id },
      });
    }
  });

  console.log(`Transferred ${complaints.length} complaints and ${tenderIds.length} tenders to ${targetEmail}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
