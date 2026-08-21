import { NextResponse } from "next/server";
import { verifyRepairWithGroq } from "@/lib/ai";

export async function POST() {
  return NextResponse.json(await verifyRepairWithGroq());
}
