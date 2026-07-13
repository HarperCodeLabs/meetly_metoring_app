// Tiny in-memory data store. Kept on globalThis so it survives module
// reloads in dev and is shared across all API route handlers in the same
// Node process. This is a test build — no external database required.

import { buildSeed, AVATAR_COLORS } from "./seed";

function getStore() {
  if (!globalThis.__MENTOR_STORE__) {
    globalThis.__MENTOR_STORE__ = buildSeed();
  }
  return globalThis.__MENTOR_STORE__;
}

function genId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

// ---- Mentors ----

export function listMentors() {
  return getStore().mentors;
}

export function getMentor(id) {
  return getStore().mentors.find((m) => m.id === id) || null;
}

function initialsFrom(name) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || parts[0]?.[1] || ""))
    .toUpperCase()
    .slice(0, 2);
}

// Create a mentor from the "Become a mentor" form. New mentors start with no
// availability slots — they add those in the mentor console.
export function createMentor(input) {
  const store = getStore();
  const required = [
    "name",
    "email",
    "industry",
    "workingStatus",
    "meetingMode",
    "yearsExperience",
    "title",
  ];
  for (const key of required) {
    if (!input[key] && input[key] !== 0) return { error: `${key} is required` };
  }
  if (!input.supportAreas || input.supportAreas.length === 0)
    return { error: "Pick at least one area of expertise" };

  const mentor = {
    id: genId("m"),
    name: input.name.trim(),
    email: input.email.trim(),
    initials: initialsFrom(input.name),
    color: AVATAR_COLORS[store.mentors.length % AVATAR_COLORS.length],
    industry: input.industry,
    workingStatus: input.workingStatus,
    meetingMode: input.meetingMode,
    yearsExperience: Number(input.yearsExperience) || 0,
    university: input.university?.trim() || "—",
    company: input.company?.trim() || "—",
    title: input.title.trim(),
    supportAreas: input.supportAreas,
    bio: input.bio?.trim() || "New mentor on meetly.",
    pricePerSession: Number(input.pricePerSession) || 60,
    meetingLink: `https://meet.example.com/${genId("room")}`,
    slots: [],
  };
  store.mentors.push(mentor);
  return { mentor };
}

export function addSlot(mentorId, isoStart, durationMins = 45) {
  const mentor = getMentor(mentorId);
  if (!mentor) return null;
  const slot = {
    id: genId("slot"),
    start: isoStart,
    durationMins,
    status: "open",
  };
  mentor.slots.push(slot);
  mentor.slots.sort((a, b) => new Date(a.start) - new Date(b.start));
  return slot;
}

export function removeSlot(mentorId, slotId) {
  const mentor = getMentor(mentorId);
  if (!mentor) return false;
  const slot = mentor.slots.find((s) => s.id === slotId);
  // Only open slots can be removed; booked slots are tied to a booking.
  if (!slot || slot.status !== "open") return false;
  mentor.slots = mentor.slots.filter((s) => s.id !== slotId);
  return true;
}

// ---- Bookings ----

export function listBookings() {
  return getStore().bookings;
}

export function listBookingsForMentor(mentorId) {
  return getStore().bookings.filter((b) => b.mentorId === mentorId);
}

export function listBookingsForMentee(email) {
  return getStore().bookings.filter(
    (b) => b.menteeEmail.toLowerCase() === email.toLowerCase()
  );
}

export function getBooking(id) {
  return getStore().bookings.find((b) => b.id === id) || null;
}

// Create a booking: marks the slot booked and authorizes (but does not
// capture) payment. Returns { booking } or { error }.
export function createBooking({ mentorId, slotId, menteeName, menteeEmail }) {
  const store = getStore();
  const mentor = getMentor(mentorId);
  if (!mentor) return { error: "Mentor not found" };
  const slot = mentor.slots.find((s) => s.id === slotId);
  if (!slot) return { error: "Slot not found" };
  if (slot.status !== "open") return { error: "Slot is no longer available" };

  slot.status = "booked";

  const booking = {
    id: genId("bk"),
    mentorId,
    mentorName: mentor.name,
    slotId,
    slotStart: slot.start,
    durationMins: slot.durationMins,
    meetingMode: mentor.meetingMode,
    menteeName,
    menteeEmail,
    amount: mentor.pricePerSession,
    status: "pending", // pending | accepted | declined
    paymentStatus: "authorized", // authorized | captured | refunded
    meetingLink: null,
    createdAt: new Date().toISOString(),
    decidedAt: null,
  };
  store.bookings.push(booking);
  return { booking };
}

// Mentor accepts: capture payment and share the meeting link.
export function acceptBooking(id) {
  const booking = getBooking(id);
  if (!booking) return { error: "Booking not found" };
  if (booking.status !== "pending") return { error: "Booking already decided" };
  const mentor = getMentor(booking.mentorId);

  booking.status = "accepted";
  booking.paymentStatus = "captured";
  booking.meetingLink =
    mentor?.meetingLink || `https://meet.example.com/${booking.id}`;
  booking.decidedAt = new Date().toISOString();
  return { booking };
}

// Mentor declines: refund the authorization and release the slot.
export function declineBooking(id) {
  const booking = getBooking(id);
  if (!booking) return { error: "Booking not found" };
  if (booking.status !== "pending") return { error: "Booking already decided" };
  const mentor = getMentor(booking.mentorId);

  booking.status = "declined";
  booking.paymentStatus = "refunded";
  booking.decidedAt = new Date().toISOString();

  // Release the slot back to open.
  const slot = mentor?.slots.find((s) => s.id === booking.slotId);
  if (slot) slot.status = "open";
  return { booking };
}
