import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("urbanpulse_role");
  response.cookies.delete("urbanpulse_user");
  return response;
}
