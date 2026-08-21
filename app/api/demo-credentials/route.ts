import { NextResponse } from "next/server";

/**
 * Exposes the demo login credentials to the client login page.
 * All values are read from environment variables (.env) — never hardcoded here.
 * This keeps real credentials out of the committed source code.
 */
export async function GET() {
  return NextResponse.json({
    emailDomain: process.env.DEMO_EMAIL_DOMAIN ?? null,
    government: {
      email: process.env.DEMO_GOVERNMENT_EMAIL ?? null,
      password: process.env.DEMO_GOVERNMENT_PASSWORD ?? null,
    },
    citizenPassword: process.env.DEMO_CITIZEN_PASSWORD ?? null,
    municipalityPassword: process.env.DEMO_MUNICIPALITY_PASSWORD ?? null,
    workerPassword: process.env.DEMO_WORKER_PASSWORD ?? null,
  });
}