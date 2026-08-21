import { NextRequest, NextResponse } from "next/server";

const protectedRoutes = {
  "/citizen": "CITIZEN",
  "/municipality": "MUNICIPALITY",
  "/worker": "WORKER",
  "/government": "GOVERNMENT"
} as const;

const roleHome = {
  CITIZEN: "/citizen",
  MUNICIPALITY: "/municipality",
  WORKER: "/worker",
  GOVERNMENT: "/government"
} as const;

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const matched = Object.entries(protectedRoutes).find(([route]) => path === route || path.startsWith(`${route}/`));
  if (!matched) return NextResponse.next();

  const role = request.cookies.get("urbanpulse_role")?.value as keyof typeof roleHome | undefined;
  if (!role) return NextResponse.redirect(new URL("/login", request.url));

  const requiredRole = matched[1];
  if (role !== requiredRole) return NextResponse.redirect(new URL(roleHome[role], request.url));

  return NextResponse.next();
}

export const config = {
  matcher: ["/citizen/:path*", "/municipality/:path*", "/worker/:path*", "/government/:path*"]
};
