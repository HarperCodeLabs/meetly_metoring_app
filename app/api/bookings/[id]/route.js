import { NextResponse } from "next/server";
import { acceptBooking, declineBooking } from "@/lib/db";

// PATCH /api/bookings/:id  body: { action: "accept" | "decline" }
export async function PATCH(req, { params }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  let result;
  if (action === "accept") result = acceptBooking(id);
  else if (action === "decline") result = declineBooking(id);
  else
    return NextResponse.json(
      { error: "action must be 'accept' or 'decline'" },
      { status: 400 }
    );

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 409 });
  }
  return NextResponse.json({ booking: result.booking });
}
