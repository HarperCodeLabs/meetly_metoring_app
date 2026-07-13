import { NextResponse } from "next/server";
import { addSlot, removeSlot } from "@/lib/db";

// Add an availability block for a mentor.
export async function POST(req, { params }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { start, durationMins } = body;
  if (!start) {
    return NextResponse.json({ error: "start is required" }, { status: 400 });
  }
  const when = new Date(start);
  if (isNaN(when.getTime())) {
    return NextResponse.json({ error: "Invalid start time" }, { status: 400 });
  }
  const slot = addSlot(id, when.toISOString(), durationMins || 45);
  if (!slot) {
    return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
  }
  return NextResponse.json({ slot }, { status: 201 });
}

// Remove an open availability block.
export async function DELETE(req, { params }) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const slotId = searchParams.get("slotId");
  if (!slotId) {
    return NextResponse.json({ error: "slotId is required" }, { status: 400 });
  }
  const ok = removeSlot(id, slotId);
  if (!ok) {
    return NextResponse.json(
      { error: "Slot not found or already booked" },
      { status: 400 }
    );
  }
  return NextResponse.json({ ok: true });
}
