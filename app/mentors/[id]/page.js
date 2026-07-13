"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatSlot } from "@/lib/format";
import { Check, ArrowRight } from "@/components/icons";
import PaymentModal from "@/components/PaymentModal";

// Short blurbs describing what each mentoring area covers.
const AREA_DESC = {
  "Career growth":
    "Clarify your direction, identify the right next move, and build a realistic plan for long-term growth.",
  "Job hunting":
    "Sharpen your search strategy, resume, and interview approach so you can land the right role faster.",
  "Job growth":
    "Navigate promotions, expand your influence, and grow into more senior responsibilities with confidence.",
  "Skill improvement":
    "Identify high-value skill gaps and create a focused practice plan that produces visible progress.",
  "University program guidance":
    "Choose the right program, strengthen your application, and prepare for what comes after you get in.",
};

const EXPECT = [
  [
    "Get focused",
    "Start with your most important question and define what a useful outcome looks like.",
  ],
  [
    "Explore options",
    "Use relevant experience and honest feedback to see the situation from new angles.",
  ],
  [
    "Leave with action",
    "Finish with clear priorities and practical next steps you can apply immediately.",
  ],
];

export default function MentorProfilePage({ params }) {
  const { id } = use(params);
  const router = useRouter();

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [mentee, setMentee] = useState({ name: "", email: "" });
  const [showBooking, setShowBooking] = useState(false);
  const [showPay, setShowPay] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Prefill mentee identity from a previous session.
    try {
      const saved = JSON.parse(localStorage.getItem("mm_mentee") || "{}");
      setMentee({ name: saved.name || "", email: saved.email || "" });
    } catch {}
  }, []);

  function load() {
    setLoading(true);
    fetch(`/api/mentors/${id}`)
      .then((r) => r.json())
      .then((d) => setMentor(d.mentor || null))
      .finally(() => setLoading(false));
  }
  useEffect(load, [id]);

  const openSlots = (mentor?.slots || [])
    .filter(
      (s) => s.status === "open" && new Date(s.start).getTime() > Date.now()
    )
    .sort((a, b) => new Date(a.start) - new Date(b.start));

  function openBooking() {
    setError("");
    setSelectedSlot((cur) =>
      cur && openSlots.some((s) => s.id === cur.id) ? cur : openSlots[0] || null
    );
    setShowBooking(true);
  }

  function continueToPayment() {
    setError("");
    if (!selectedSlot) return setError("Please pick a time.");
    if (!mentee.name.trim() || !mentee.email.trim())
      return setError("Please enter your name and email.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mentee.email))
      return setError("Please enter a valid email.");
    localStorage.setItem("mm_mentee", JSON.stringify(mentee));
    setShowBooking(false);
    setShowPay(true);
  }

  async function confirmPayment() {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mentorId: id,
        slotId: selectedSlot.id,
        menteeName: mentee.name.trim(),
        menteeEmail: mentee.email.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setShowPay(false);
      setError(data.error || "Booking failed.");
      load();
      return;
    }
    router.push(`/bookings?new=${data.booking.id}`);
  }

  if (loading) return <div className="spinner-wrap">Loading profile…</div>;
  if (!mentor)
    return (
      <div className="empty">
        <h3>Mentor not found</h3>
        <Link className="btn btn-ghost btn-sm" href="/">
          Back to directory
        </Link>
      </div>
    );

  const firstName = mentor.name.split(" ")[0];
  const accepting = openSlots.length > 0;
  const sessionLength = openSlots[0]?.durationMins || 45;
  const photoStyle = {
    backgroundColor: mentor.color,
    backgroundImage:
      "linear-gradient(150deg, rgba(255,255,255,0.16), rgba(0,0,0,0.16))",
  };

  return (
    <>
      <Link href="/" className="back-link">
        ← Back to all mentors
      </Link>

      <div className="detail">
        {/* ---------- Left: profile ---------- */}
        <div className="detail-card">
          {/* header */}
          <section className="sec detail-head">
            <div className="detail-photo" style={photoStyle}>
              {mentor.initials}
              <span className={`accepting-badge${accepting ? "" : " busy"}`}>
                <span className="dot" />
                {accepting ? "Accepting mentees" : "Booked up"}
              </span>
            </div>
            <div>
              <div className="eyebrow">Verified mentor · {mentor.industry}</div>
              <h1 className="name">{mentor.name}</h1>
              <div className="role">{mentor.title}</div>
              <div className="company">{mentor.company}</div>
              <div className="pill-row">
                <span className="pill-outline">
                  {mentor.yearsExperience} years experience
                </span>
                <span className="pill-outline">{mentor.meetingMode}</span>
                <span className="pill-outline">{mentor.workingStatus}</span>
              </div>
            </div>
          </section>

          {/* about */}
          <section className="sec">
            <div className="eyebrow">About</div>
            <h2 className="sec-title">
              Practical guidance grounded in experience
            </h2>
            <p className="bio-text">{mentor.bio}</p>
            <blockquote className="pull-quote">
              “My goal is for you to leave with more clarity, stronger
              confidence, and a next step you can actually use.”
            </blockquote>
          </section>

          {/* mentoring areas */}
          <section className="sec">
            <div className="eyebrow">Mentoring areas</div>
            <h2 className="sec-title">How {firstName} can help you</h2>
            <div className="help-grid">
              {mentor.supportAreas.map((a, i) => (
                <div className="help-card" key={a}>
                  <span className="help-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h4>{a}</h4>
                    <p>
                      {AREA_DESC[a] ||
                        `Get focused, experience-based guidance on ${a.toLowerCase()}.`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* what to expect */}
          <section className="sec">
            <div className="eyebrow">The session</div>
            <h2 className="sec-title">What you can expect</h2>
            <div className="expect-grid">
              {EXPECT.map(([title, desc], i) => (
                <div className="expect-card" key={title}>
                  <div className="expect-num">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h4>{title}</h4>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* background */}
          <section className="sec">
            <div className="eyebrow">Background</div>
            <h2 className="sec-title">Experience and education</h2>
            <div className="timeline">
              <div className="tl-item">
                <div className="tl-label">Current / most recent</div>
                <div className="tl-title">{mentor.title}</div>
                <div className="tl-sub">
                  {mentor.company} · {mentor.industry}
                </div>
              </div>
              <div className="tl-item">
                <div className="tl-label">Education</div>
                <div className="tl-title">{mentor.university}</div>
                <div className="tl-sub">
                  Academic foundation supporting {mentor.yearsExperience} years
                  of professional experience.
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ---------- Right: booking ---------- */}
        <aside className="book-card">
          <div className="eyebrow">Start a conversation</div>
          <div className="title">Meet with {firstName}</div>
          <p className="desc">
            Bring one challenge, decision, or goal. Leave with a clearer way
            forward.
          </p>

          <div className="book-info">
            <div className="book-info-row">
              <span>Session length</span>
              <b>{sessionLength} minutes</b>
            </div>
            <div className="book-info-row">
              <span>Meeting format</span>
              <b>{mentor.meetingMode}</b>
            </div>
            <div className="book-info-row">
              <span>Session price</span>
              <b>${mentor.pricePerSession}</b>
            </div>
            <div className="book-info-row">
              <span>Typical response</span>
              <b>Within 24 hours</b>
            </div>
          </div>

          {error && !showBooking && (
            <div className="toast toast-error">{error}</div>
          )}

          <button
            className="btn btn-primary btn-block btn-lg"
            onClick={openBooking}
            disabled={!accepting}
          >
            {accepting ? (
              <>
                Request a session <ArrowRight />
              </>
            ) : (
              "No open times right now"
            )}
          </button>

          <p className="book-note">
            You won&apos;t be charged until {firstName} accepts your request.
          </p>

          <div className="verified-row">
            <span className="verified-check">
              <Check />
            </span>
            <div>
              <div className="vt">Verified professional</div>
              <div className="vs">Identity and experience reviewed</div>
            </div>
          </div>
        </aside>
      </div>

      {/* ---------- Booking modal (slot + details) ---------- */}
      {showBooking && (
        <div className="modal-overlay" onClick={() => setShowBooking(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Request a session</h2>
            <div className="sub">
              with {mentor.name} · ${mentor.pricePerSession}
            </div>

            {error && <div className="toast toast-error">{error}</div>}

            <div className="field">
              <label>Choose a time</label>
              <div className="slot-picker">
                {openSlots.map((s) => (
                  <div
                    key={s.id}
                    className={`slot-pick${
                      selectedSlot?.id === s.id ? " selected" : ""
                    }`}
                    onClick={() => {
                      setSelectedSlot(s);
                      setError("");
                    }}
                  >
                    <div>
                      <div className="slot-when">{formatSlot(s.start)}</div>
                      <div className="slot-sub">{s.durationMins} minutes</div>
                    </div>
                    <span className="radio" />
                  </div>
                ))}
              </div>
            </div>

            <div className="field">
              <label>Your name</label>
              <input
                type="text"
                placeholder="Jane Doe"
                value={mentee.name}
                onChange={(e) =>
                  setMentee((m) => ({ ...m, name: e.target.value }))
                }
              />
            </div>
            <div className="field">
              <label>Your email</label>
              <input
                type="email"
                placeholder="jane@example.com"
                value={mentee.email}
                onChange={(e) =>
                  setMentee((m) => ({ ...m, email: e.target.value }))
                }
              />
            </div>

            <div className="summary-row total" style={{ marginBottom: 14 }}>
              <span>Total</span>
              <span>${mentor.pricePerSession}</span>
            </div>

            <div className="actions">
              <button
                className="btn btn-ghost"
                onClick={() => setShowBooking(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary btn-block"
                onClick={continueToPayment}
              >
                Continue to payment
              </button>
            </div>
          </div>
        </div>
      )}

      {showPay && (
        <PaymentModal
          amount={mentor.pricePerSession}
          mentorName={mentor.name}
          slotLabel={formatSlot(selectedSlot.start)}
          onCancel={() => setShowPay(false)}
          onConfirm={confirmPayment}
        />
      )}
    </>
  );
}
