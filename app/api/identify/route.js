import { NextResponse } from "next/server";
import { identifyFishFromImage } from "@/lib/ai";

export async function POST(req) {
  try {
    const body = await req.json();
    const { imageBase64, location } = body || {};
    if (!imageBase64) return NextResponse.json({ error: "imageBase64 is required" }, { status: 400 });
    const out = await identifyFishFromImage({ imageBase64, location });
    return NextResponse.json(out);
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}
