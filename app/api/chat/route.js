import { NextResponse } from "next/server";
import { generateFishingText } from "@/lib/ai";

export async function POST(req) {
  try {
    const body = await req.json();
    const { mode, message, species, location, waterType, season, query } = body || {};
    const out = await generateFishingText({ mode, message, species, location, waterType, season, query });
    return NextResponse.json(out);
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}
