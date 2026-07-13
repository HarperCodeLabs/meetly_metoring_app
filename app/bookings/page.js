"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatSlot } from "@/lib/format";

function StatusBadge({ status }) {
  const map = {
    pending: ["badge-pending", "Pending mentor approval"],
    accepted: ["badge-accepted", "Accepted"],
    declined: ["badge-declined", "Declined"],
  };
  const [cls, label] = map[status] || ["badge-pending", status];
  return <span className={`badge ${cls}`}>{label}</span>;
}

function BookingsInner() {
  const searchParams = useSearchParams();
  const newId = searchParams.get("new");

  const [email, setEmail] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mm_mentee") || "{}");
      setEmail(saved.email || "");
    } catch {
      setEmail("");
    }
  }, []);

  useEffect(() => {
    if (email === null) return;
    if (!email) {
      setLoading(false);
      return;
    }
    fetch(`/api/bookings?menteeEmail=${encodeURIComponent(email)}`)
      .then((r) => r.json())
      .then((d) => setBookings(d.bookings || []))
      .finally(() => setLoading(false));
  }, [email]);

  if (loading) return <div className="spinner-wrap">Loading your bookings…</div>;

  if (!email)
    return (
      <div className="empty">
        <h3>No bookings yet</h3>
        <p>Book a session with a mentor and it will show up here.</p>
        <Link className="btn btn-primary btn-sm" href="/" style={{ marginTop: 12 }}>
          Find a mentor
        </Link>
      </div>
    );

  return (
    <>
      <div className="page-head">
        <h1>My bookings</h1>
        <p>Sessions booked as {email}.</p>
      </div>

      {newId && (
        <div className="toast toast-success">
          Booking confirmed and payment authorized. The mentor has been notified
          and will accept or decline shortly.
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="empty">
          <h3>No bookings yet</h3>
          <p>Book a session with a mentor and it will show up here.</p>
          <Link className="btn btn-primary btn-sm" href="/" style={{ marginTop: 12 }}>
            Find a mentor
          </Link>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((b) => (
            <div className="booking-item" key={b.id}>
              <div className="bi-top">
                <div>
                  <h3>{b.mentorName}</h3>
                  <div className="bi-sub">{formatSlot(b.slotStart)}</div>
                </div>
                <StatusBadge status={b.status} />
              </div>

              <div className="bi-meta">
                <span>
                  Duration <b>{b.durationMins} min</b>
                </span>
                <span>
                  Mode <b>{b.meetingMode}</b>
                </span>
                <span>
                  Amount <b>${b.amount}</b>
                </span>
                <span>
                  Payment <b>{paymentLabel(b.paymentStatus)}</b>
                </span>
              </div>

              {b.status === "accepted" && b.meetingLink && (
                <div className="meeting-link">
                  🔗 Meeting link:&nbsp;
                  <a href={b.meetingLink} target="_blank" rel="noreferrer">
                    {b.meetingLink}
                  </a>
                </div>
              )}
              {b.status === "declined" && (
                <div className="bi-sub">
                  The mentor couldn&apos;t make this slot. Your payment
                  authorization was released — you were not charged.
                </div>
              )}
              {b.status === "pending" && (
                <div className="bi-sub">
                  Waiting for the mentor to accept. You&apos;ll get the meeting
                  link here once they do.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function paymentLabel(s) {
  return { authorized: "Authorized", captured: "Charged", refunded: "Refunded" }[s] || s;
}

export default function BookingsPage() {
  return (
    <Suspense fallback={<div className="spinner-wrap">Loading…</div>}>
      <BookingsInner />
    </Suspense>
  );
}
