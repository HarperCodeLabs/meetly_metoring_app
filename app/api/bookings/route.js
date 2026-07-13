import { NextResponse } from "next/server";
import {
  createBooking,
  listBookings,
  listBookingsForMentor,
  listBookingsForMentee,
} from "@/lib/db";

// GET /api/bookings?mentorId=... or ?menteeEmail=...
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const mentorId = searchParams.get("mentorId");
  const menteeEmail = searchParams.get("menteeEmail");

  let bookings;
  if (mentorId) bookings = listBookingsForMentor(mentorId);
  else if (menteeEmail) bookings = listBookingsForMentee(menteeEmail);
  else bookings = listBookings();

  // Newest first.
  bookings = [...bookings].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  return NextResponse.json({ bookings });
}

// POST /api/bookings  -> create a booking (authorizes payment)
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const { mentorId, slotId, menteeName, menteeEmail } = body;
  if (!mentorId || !slotId || !menteeName || !menteeEmail) {
    return NextResponse.json(
      { error: "mentorId, slotId, menteeName and menteeEmail are required" },
      { status: 400 }
    );
  }
  const result = createBooking({ mentorId, slotId, menteeName, menteeEmail });
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }
  return NextResponse.json({ booking: result.booking }, { status: 201 });
}
