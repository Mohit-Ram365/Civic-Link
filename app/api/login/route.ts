import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { email, password, role } = await request.json();
  const user = await prisma.user.findFirst({ where: { email, password, role } });
  if (!user) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  const response = NextResponse.json({ user: { id: user.id, name: user.name, role: user.role } });
  response.cookies.set("urbanpulse_role", user.role, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8
  });
  response.cookies.set("urbanpulse_user", user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8
  });
  return response;
}
