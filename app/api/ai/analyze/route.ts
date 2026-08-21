import { NextResponse } from "next/server";
import { analyzeWithGroq } from "@/lib/ai";

export async function POST(request: Request) {
  const body = await request.json();
  const analysis = await analyzeWithGroq({
    imageBase64: body.imageBase64,
    description: body.description ?? "",
    address: body.address ?? "",
    latitude: Number(body.latitude ?? 0),
    longitude: Number(body.longitude ?? 0)
  });
  return NextResponse.json({ analysis });
}
