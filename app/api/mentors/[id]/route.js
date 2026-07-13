import { NextResponse } from "next/server";
import { getMentor } from "@/lib/db";

export async function GET(_req, { params }) {
  const { id } = await params;
  const mentor = getMentor(id);
  if (!mentor) {
    return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
  }
  return NextResponse.json({ mentor });
}
