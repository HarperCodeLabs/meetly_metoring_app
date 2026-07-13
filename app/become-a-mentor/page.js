"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Sprout, Star, ShieldCheck } from "@/components/icons";
import {
  INDUSTRIES,
  WORKING_STATUSES,
  MEETING_MODES,
  SUPPORT_AREAS,
} from "@/lib/seed";

const STEPS = [
  {
    icon: <Users />,
    title: "Make meaningful connections",
    body: "Build relationships and grow your professional network.",
  },
  {
    icon: <Sprout />,
    title: "Give back and inspire",
    body: "Help others learn, grow and navigate their careers.",
  },
  {
    icon: <Star />,
    title: "Grow as a leader",
    body: "Mentoring helps you reflect, sharpen your skills and lead better.",
  },
];

const EMPTY = {
  name: "",
  email: "",
  industry: "",
  workingStatus: "",
  meetingMode: "",
  yearsExperience: "",
  university: "",
  company: "",
  title: "",
  pricePerSession: "",
  supportAreas: [],
  bio: "",
};

export default function BecomeMentorPage() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  function toggleArea(a) {
    setForm((f) => ({
      ...f,
      supportAreas: f.supportAreas.includes(a)
        ? f.supportAreas.filter((x) => x !== a)
        : [...f.supportAreas, a],
    }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    const need = [
      ["name", "your name"],
      ["email", "your email"],
      ["industry", "an industry"],
      ["workingStatus", "your working status"],
      ["meetingMode", "a meeting mode"],
      ["yearsExperience", "years of experience"],
      ["title", "your designation / title"],
    ];
    for (const [k, label] of need) {
      if (!String(form[k]).trim()) return setError(`Please enter ${label}.`);
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email))
      return setError("Please enter a valid email address.");
    if (form.supportAreas.length === 0)
      return setError("Please pick at least one area of expertise.");

    setBusy(true);
    const res = await fetch("/api/mentors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error || "Something went wrong.");
    router.push(`/mentor?new=${data.mentor.id}`);
  }

  return (
    <div className="become">
      <div className="become-left">
        <h1>
          Share what
          <br />
          you&apos;ve learned.
        </h1>
        <p className="lead">
          Become a mentor and make a real impact on someone&apos;s career
          journey.
        </p>

        <div>
          {STEPS.map((s, i) => (
            <div className="step" key={i}>
              <div className="step-num">{i + 1}</div>
              <div className="step-body">
                <h3>
                  <span className="step-icon">{s.icon}</span>
                  {s.title}
                </h3>
                <p>{s.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="become-illo">
          <Illustration />
        </div>
      </div>

      <form className="form-card" onSubmit={submit}>
        <h2>Create your mentor profile</h2>

        {error && <div className="toast toast-error">{error}</div>}

        <div className="form-grid">
          <div>
            <label>Full name</label>
            <input
              placeholder="Enter your full name"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
            />
          </div>
          <div>
            <label>Email address</label>
            <input
              placeholder="Enter your email address"
              value={form.email}
              onChange={(e) => set({ email: e.target.value })}
            />
          </div>

          <div>
            <label>Industry</label>
            <select
              value={form.industry}
              onChange={(e) => set({ industry: e.target.value })}
            >
              <option value="">Select your industry</option>
              {INDUSTRIES.map((i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Working status</label>
            <select
              value={form.workingStatus}
              onChange={(e) => set({ workingStatus: e.target.value })}
            >
              <option value="">Select your working status</option>
              {WORKING_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label>Meeting mode</label>
            <select
              value={form.meetingMode}
              onChange={(e) => set({ meetingMode: e.target.value })}
            >
              <option value="">Select meeting mode</option>
              {MEETING_MODES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Years of experience</label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 8"
              value={form.yearsExperience}
              onChange={(e) => set({ yearsExperience: e.target.value })}
            />
          </div>

          <div>
            <label>University</label>
            <input
              placeholder="Enter your university"
              value={form.university}
              onChange={(e) => set({ university: e.target.value })}
            />
          </div>
          <div>
            <label>Company</label>
            <input
              placeholder="Enter your company"
              value={form.company}
              onChange={(e) => set({ company: e.target.value })}
            />
          </div>

          <div>
            <label>Designation / title</label>
            <input
              placeholder="Enter your designation or title"
              value={form.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          </div>
          <div>
            <label>Session price (USD)</label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 80"
              value={form.pricePerSession}
              onChange={(e) => set({ pricePerSession: e.target.value })}
            />
          </div>

          <div className="full">
            <label>Areas of expertise</label>
            <div className="checks">
              {SUPPORT_AREAS.map((a) => {
                const on = form.supportAreas.includes(a);
                return (
                  <span
                    key={a}
                    className={`check-pill${on ? " on" : ""}`}
                    onClick={() => toggleArea(a)}
                    role="checkbox"
                    aria-checked={on}
                  >
                    {a}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="full">
            <label>Short bio</label>
            <textarea
              maxLength={500}
              placeholder="Tell mentees about your background, experience and what you enjoy mentoring."
              value={form.bio}
              onChange={(e) => set({ bio: e.target.value })}
            />
            <div className="char-count">{form.bio.length}/500</div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block btn-lg"
          style={{ marginTop: 8 }}
          disabled={busy}
        >
          {busy ? "Creating…" : "Create mentor profile"}
        </button>

        <div className="privacy">
          <ShieldCheck />
          Your information is safe with us. We respect your privacy.
        </div>
      </form>
    </div>
  );
}

function Illustration() {
  return (
    <svg
      viewBox="0 0 420 200"
      width="100%"
      height="auto"
      role="img"
      aria-label="A path winding over green hills toward a figure at the top"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef4ff" />
          <stop offset="1" stopColor="#f5f9ff" />
        </linearGradient>
      </defs>
      <rect width="420" height="200" fill="url(#sky)" rx="16" />
      <circle cx="70" cy="46" r="16" fill="#d6e6ff" />
      <circle cx="92" cy="50" r="12" fill="#ebf3ff" />
      <path
        d="M0 150 C 90 110, 150 170, 230 130 S 360 90, 420 120 L420 200 L0 200 Z"
        fill="#cddcf2"
      />
      <path
        d="M0 175 C 110 150, 180 195, 280 165 S 390 150, 420 165 L420 200 L0 200 Z"
        fill="#1c3a63"
        opacity="0.92"
      />
      <path
        d="M150 200 C 190 175, 210 150, 250 128 C 280 112, 300 104, 318 96"
        fill="none"
        stroke="#f5f9ff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="2 12"
      />
      <g fill="#0a1f44">
        <circle cx="322" cy="86" r="4.2" />
        <rect x="319" y="90" width="6" height="12" rx="3" />
      </g>
      <g fill="#217ffe">
        <circle cx="168" cy="182" r="3.4" />
        <rect x="165.6" y="185" width="5" height="10" rx="2.5" />
      </g>
    </svg>
  );
}
