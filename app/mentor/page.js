"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Avatar from "@/components/Avatar";
import { formatSlot } from "@/lib/format";

function MentorConsoleInner() {
  const searchParams = useSearchParams();
  const newId = searchParams.get("new");

  const [mentors, setMentors] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [bookings, setBookings] = useState([]);
  const [newSlot, setNewSlot] = useState("");
  const [msg, setMsg] = useState(
    newId
      ? {
          type: "success",
          text: "Your mentor profile is live! Add your availability below so mentees can book you.",
        }
      : null
  );
  const [loading, setLoading] = useState(true);

  const active = useMemo(
    () => mentors.find((m) => m.id === activeId) || null,
    [mentors, activeId]
  );

  function loadMentors() {
    return fetch("/api/mentors")
      .then((r) => r.json())
      .then((d) => {
        setMentors(d.mentors || []);
        setActiveId((cur) => cur || newId || d.mentors?.[0]?.id || "");
      });
  }

  useEffect(() => {
    loadMentors().finally(() => setLoading(false));
  }, []);

  function loadBookings(id) {
    if (!id) return;
    fetch(`/api/bookings?mentorId=${id}`)
      .then((r) => r.json())
      .then((d) => setBookings(d.bookings || []));
  }

  useEffect(() => {
    loadBookings(activeId);
  }, [activeId]);

  async function refreshAll() {
    await loadMentors();
    loadBookings(activeId);
  }

  async function addSlot(e) {
    e.preventDefault();
    setMsg(null);
    if (!newSlot) return;
    const res = await fetch(`/api/mentors/${activeId}/slots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ start: newSlot }),
    });
    const data = await res.json();
    if (!res.ok) return setMsg({ type: "error", text: data.error });
    setNewSlot("");
    setMsg({ type: "success", text: "Availability added." });
    await loadMentors();
  }

  async function removeSlot(slotId) {
    const res = await fetch(`/api/mentors/${activeId}/slots?slotId=${slotId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) return setMsg({ type: "error", text: data.error });
    await loadMentors();
  }

  async function decide(bookingId, action) {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) return setMsg({ type: "error", text: data.error });
    setMsg({
      type: "success",
      text:
        action === "accept"
          ? "Accepted — payment captured and the meeting link was shared."
          : "Declined — the mentee was refunded and the slot released.",
    });
    await refreshAll();
  }

  if (loading) return <div className="spinner-wrap">Loading console…</div>;

  const pending = bookings.filter((b) => b.status === "pending");
  const decided = bookings.filter((b) => b.status !== "pending");
  const sortedSlots = [...(active?.slots || [])].sort(
    (a, b) => new Date(a.start) - new Date(b.start)
  );

  return (
    <>
      <div className="page-head">
        <h1>Mentor console</h1>
        <p>
          Manage your availability and respond to booking requests. Choose which
          mentor you&apos;re acting as (demo — no login in this test build).
        </p>
      </div>

      <div className="console-head">
        <label style={{ fontWeight: 600, fontSize: 14 }}>Acting as:</label>
        <select value={activeId} onChange={(e) => setActiveId(e.target.value)}>
          {mentors.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        {active && (
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar mentor={active} />
            <span style={{ color: "var(--muted)", fontSize: 14 }}>
              {active.title}
            </span>
          </span>
        )}
      </div>

      {msg && (
        <div className={`toast toast-${msg.type}`}>{msg.text}</div>
      )}

      <div className="console-grid">
        {/* Booking requests */}
        <div className="card">
          <h2>Booking requests</h2>
          {pending.length === 0 ? (
            <p className="card-title">No pending requests right now.</p>
          ) : (
            <div className="booking-list">
              {pending.map((b) => (
                <div className="booking-item" key={b.id} style={{ boxShadow: "none" }}>
                  <div className="bi-top">
                    <div>
                      <h3>{b.menteeName}</h3>
                      <div className="bi-sub">{b.menteeEmail}</div>
                    </div>
                    <span className="badge badge-pending">Pending</span>
                  </div>
                  <div className="bi-meta">
                    <span>
                      Slot <b>{formatSlot(b.slotStart)}</b>
                    </span>
                    <span>
                      Amount <b>${b.amount}</b>
                    </span>
                    <span>
                      Payment <b>Authorized</b>
                    </span>
                  </div>
                  <div className="actions">
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => decide(b.id, "accept")}
                    >
                      Accept & share link
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => decide(b.id, "decline")}
                    >
                      Decline & refund
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {decided.length > 0 && (
            <>
              <h2 style={{ marginTop: 22 }}>History</h2>
              <div className="booking-list">
                {decided.map((b) => (
                  <div className="booking-item" key={b.id} style={{ boxShadow: "none" }}>
                    <div className="bi-top">
                      <div>
                        <h3>{b.menteeName}</h3>
                        <div className="bi-sub">{formatSlot(b.slotStart)}</div>
                      </div>
                      <span
                        className={`badge ${
                          b.status === "accepted"
                            ? "badge-accepted"
                            : "badge-declined"
                        }`}
                      >
                        {b.status === "accepted" ? "Accepted" : "Declined"}
                      </span>
                    </div>
                    {b.status === "accepted" && b.meetingLink && (
                      <div className="meeting-link">
                        🔗&nbsp;
                        <a href={b.meetingLink} target="_blank" rel="noreferrer">
                          {b.meetingLink}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Availability */}
        <div className="card">
          <h2>My availability</h2>
          <form className="add-slot-row" onSubmit={addSlot}>
            <input
              type="datetime-local"
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
            />
            <button className="btn btn-primary btn-sm" type="submit">
              Add slot
            </button>
          </form>

          {sortedSlots.length === 0 ? (
            <p className="card-title">No slots yet. Add one above.</p>
          ) : (
            <div>
              {sortedSlots.map((s) => (
                <div className="slot-manage" key={s.id}>
                  <div>
                    <div className="slot-when">{formatSlot(s.start)}</div>
                    <div className="slot-sub">{s.durationMins} min</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className={`slot-status ${s.status}`}>{s.status}</span>
                    <button
                      className="remove-x"
                      title={
                        s.status === "booked"
                          ? "Booked slots can't be removed"
                          : "Remove slot"
                      }
                      disabled={s.status === "booked"}
                      onClick={() => removeSlot(s.id)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="note">
            Booked slots disappear from the mentee&apos;s view automatically and
            can&apos;t be removed until the booking is resolved.
          </p>
        </div>
      </div>
    </>
  );
}

export default function MentorConsolePage() {
  return (
    <Suspense fallback={<div className="spinner-wrap">Loading console…</div>}>
      <MentorConsoleInner />
    </Suspense>
  );
}
