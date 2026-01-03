import { NextResponse } from "next/server";
import { addCatch, deleteCatch, listCatches } from "@/lib/storage";

export async function GET() {
  try {
    const items = await listCatches();
    return NextResponse.json({ items });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    if (!body?.species) return NextResponse.json({ error: "species is required" }, { status: 400 });
    const item = await addCatch({
      id: body.id,
      species: body.species,
      scientificName: body.scientificName || "",
      location: body.location || "",
      weightLbs: typeof body.weightLbs === "number" ? body.weightLbs : null,
      notes: body.notes || "",
      date: body.date || new Date().toISOString(),
      imageBase64: body.imageBase64 || null
    });
    return NextResponse.json({ item });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
    await deleteCatch(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}
