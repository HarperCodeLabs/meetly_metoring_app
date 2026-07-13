import { NextResponse } from "next/server";
import { listMentors, createMentor } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ mentors: listMentors() });
}

// POST /api/mentors -> create a mentor profile (Become a mentor form)
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const result = createMentor(body);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }
  return NextResponse.json({ mentor: result.mentor }, { status: 201 });
}
