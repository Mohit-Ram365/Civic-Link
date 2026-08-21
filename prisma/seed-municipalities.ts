import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env`);
  return value;
}

// Municipality demo credentials come from .env (never hardcoded in source).
const emailDomain = required("DEMO_EMAIL_DOMAIN");
const municipalityPassword = required("DEMO_MUNICIPALITY_PASSWORD");

const municipalities = [
  { cityName: "Bhubaneswar", stateName: "Odisha", municipalityName: "Bhubaneswar Municipality" },
  { cityName: "Jaipur", stateName: "Rajasthan", municipalityName: "Jaipur Municipality" },
  { cityName: "Chennai", stateName: "Tamil Nadu", municipalityName: "Chennai Municipality" },
  { cityName: "Pune", stateName: "Maharashtra", municipalityName: "Pune Municipality" },
  { cityName: "Ahmedabad", stateName: "Gujarat", municipalityName: "Ahmedabad Municipality" },
].map((m) => ({
  ...m,
  email: `${m.cityName.toLowerCase()}@${emailDomain}`,
  password: municipalityPassword,
}));

const departments = [
  "Road Department",
  "Sanitation Department",
  "Water Department",
  "Electrical Department",
  "Drainage Department",
];

async function main() {
  console.log("Seeding municipalities and accounts...");

  for (const mun of municipalities) {
    // Find or create state
    let state = await prisma.state.findFirst({ where: { name: mun.stateName } });
    if (!state) {
      state = await prisma.state.create({ data: { name: mun.stateName } });
    }

    // Find or create city
    let city = await prisma.city.findFirst({ where: { name: mun.cityName, stateId: state.id } });
    if (!city) {
      city = await prisma.city.create({ data: { name: mun.cityName, stateId: state.id } });
    }

    // Find or create municipality
    let municipality = await prisma.municipality.findFirst({ where: { name: mun.municipalityName } });
    if (!municipality) {
      municipality = await prisma.municipality.create({
        data: { name: mun.municipalityName, cityId: city.id, healthScore: 82 },
      });
    }

    // Create departments for this municipality
    for (let i = 0; i < departments.length; i++) {
      const slaHours = [36, 30, 24, 18, 12][i];
      const deptName = departments[i];
      const existingDept = await prisma.department.findFirst({
        where: { name: deptName, municipalityId: municipality.id },
      });
      if (!existingDept) {
        await prisma.department.create({
          data: { name: deptName, slaHours, municipalityId: municipality.id },
        });
      }
    }

    // Create municipality user account
    const existingUser = await prisma.user.findUnique({
      where: { email: mun.email },
    });
    if (!existingUser) {
      await prisma.user.create({
        data: {
          name: `Municipal Officer - ${mun.municipalityName}`,
          email: mun.email,
          password: mun.password,
          role: Role.MUNICIPALITY,
          municipalityId: municipality.id,
        },
      });
      console.log(`  Created account: ${mun.email}`);
    } else {
      console.log(`  Account already exists: ${mun.email}`);
    }
  }

  console.log("\nMunicipality seeding completed!");
  console.log("\n--- Municipality accounts ready ---");
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());