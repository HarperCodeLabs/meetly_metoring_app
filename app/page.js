"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Clock, meetingIcon } from "@/components/icons";
import { nextOpenSlot } from "@/lib/format";
import {
  INDUSTRIES,
  WORKING_STATUSES,
  MEETING_MODES,
  SUPPORT_AREAS,
} from "@/lib/seed";

const PAGE_SIZE = 6;

const EMPTY = {
  q: "",
  industry: "",
  supportArea: "",
  workingStatus: "",
  meetingMode: "",
  minExp: "",
  maxExp: "",
  university: "",
};

export default function DirectoryPage() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [f, setF] = useState(EMPTY);
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("/api/mentors")
      .then((r) => r.json())
      .then((d) => setMentors(d.mentors || []))
      .finally(() => setLoading(false));
  }, []);

  const universities = useMemo(
    () => [...new Set(mentors.map((m) => m.university))].sort(),
    [mentors]
  );

  const set = (patch) => {
    setF((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    let list = mentors.filter((m) => {
      if (q) {
        const hay = `${m.name} ${m.title} ${m.company} ${m.industry} ${m.supportAreas.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (f.industry && m.industry !== f.industry) return false;
      if (f.supportArea && !m.supportAreas.includes(f.supportArea)) return false;
      if (f.workingStatus && m.workingStatus !== f.workingStatus) return false;
      if (f.meetingMode) {
        if (m.meetingMode !== f.meetingMode && m.meetingMode !== "Both")
          return false;
      }
      if (f.minExp && m.yearsExperience < Number(f.minExp)) return false;
      if (f.maxExp && m.yearsExperience > Number(f.maxExp)) return false;
      if (f.university && m.university !== f.university) return false;
      return true;
    });

    if (sort === "experience")
      list = [...list].sort((a, b) => b.yearsExperience - a.yearsExperience);
    else if (sort === "price-asc")
      list = [...list].sort((a, b) => a.pricePerSession - b.pricePerSession);
    else if (sort === "price-desc")
      list = [...list].sort((a, b) => b.pricePerSession - a.pricePerSession);
    return list;
  }, [mentors, f, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (current - 1) * PAGE_SIZE,
    current * PAGE_SIZE
  );

  const activeCount =
    (f.industry ? 1 : 0) +
    (f.supportArea ? 1 : 0) +
    (f.workingStatus ? 1 : 0) +
    (f.meetingMode ? 1 : 0) +
    (f.minExp || f.maxExp ? 1 : 0) +
    (f.university ? 1 : 0);

  return (
    <>
      <section className="hero">
        <h1>
          Find someone
          <br />
          who&apos;s been there.
        </h1>
        <p className="lead">
          Browse mentors, filter by what you need, then book an open slot. You
          only pay once the mentor accepts.
        </p>

        <div className="searchbar">
          <div className="search-input">
            <Search />
            <input
              placeholder="Search by name, title, company or expertise"
              value={f.q}
              onChange={(e) => set({ q: e.target.value })}
            />
          </div>
          <select
            value={f.industry}
            onChange={(e) => set({ industry: e.target.value })}
            aria-label="Industry"
          >
            <option value="">Industry</option>
            {INDUSTRIES.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
          <select
            value={f.supportArea}
            onChange={(e) => set({ supportArea: e.target.value })}
            aria-label="Expertise"
          >
            <option value="">Expertise</option>
            {SUPPORT_AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
      </section>

      <div className="results-bar">
        <span className="results-count">
          {loading ? (
            "Loading…"
          ) : (
            <>
              <b>{filtered.length}</b> mentor{filtered.length === 1 ? "" : "s"}{" "}
              found
            </>
          )}
        </span>

        <div className="filter-chips">
          <select
            value={f.workingStatus}
            onChange={(e) => set({ workingStatus: e.target.value })}
          >
            <option value="">Any status</option>
            {WORKING_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value={f.meetingMode}
            onChange={(e) => set({ meetingMode: e.target.value })}
          >
            <option value="">Any mode</option>
            {MEETING_MODES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value={f.university}
            onChange={(e) => set({ university: e.target.value })}
          >
            <option value="">Any university</option>
            {universities.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
          <span className="exp-range">
            <input
              type="number"
              min="0"
              placeholder="Min yrs"
              value={f.minExp}
              onChange={(e) => set({ minExp: e.target.value })}
            />
            –
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={f.maxExp}
              onChange={(e) => set({ maxExp: e.target.value })}
            />
          </span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="relevance">Sort: Relevance</option>
            <option value="experience">Most experienced</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
          {activeCount > 0 && (
            <button className="filter-clear" onClick={() => set(EMPTY)}>
              Clear ({activeCount})
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="spinner-wrap">Loading mentors…</div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <h3>No mentors match those filters</h3>
          <p>Try widening your criteria or clearing a filter.</p>
        </div>
      ) : (
        <>
          <div className="mentor-grid">
            {pageItems.map((m) => (
              <MentorCard key={m.id} mentor={m} />
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              page={current}
              totalPages={totalPages}
              onChange={setPage}
            />
          )}
        </>
      )}
    </>
  );
}

function MentorCard({ mentor }) {
  const available = !!nextOpenSlot(mentor);
  const shown = mentor.supportAreas.slice(0, 2);
  const extra = mentor.supportAreas.length - shown.length;

  return (
    <Link href={`/mentors/${mentor.id}`} className="mentor-card">
      <div
        className="card-photo"
        style={{
          backgroundColor: mentor.color,
          backgroundImage:
            "linear-gradient(150deg, rgba(255,255,255,0.16), rgba(0,0,0,0.14))",
        }}
      >
        <span className="photo-initials">{mentor.initials}</span>
        <span className={`avail-badge${available ? "" : " busy"}`}>
          <span className="dot" />
          {available ? "Available" : "Booked up"}
        </span>
      </div>

      <div className="card-body">
        <p className="card-name">{mentor.name}</p>
        <div className="card-role">{mentor.title}</div>
        <div className="card-company">{mentor.company}</div>

        <div className="card-meta">
          <span className="mi">
            <Clock /> {mentor.yearsExperience} years
          </span>
          <span className="mi">
            {meetingIcon(mentor.meetingMode)} {mentor.meetingMode}
          </span>
        </div>

        <div className="tags">
          {shown.map((a) => (
            <span key={a} className="tag">
              {a}
            </span>
          ))}
          {extra > 0 && <span className="tag more">+{extra}</span>}
        </div>

        <div className="card-foot">
          <span className="price">
            ${mentor.pricePerSession} <small>/ session</small>
          </span>
          <span className="btn btn-ghost btn-sm">View profile</span>
        </div>
      </div>
    </Link>
  );
}

function Pagination({ page, totalPages, onChange }) {
  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);
  return (
    <div className="pagination">
      <button
        className="page-btn"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        ‹
      </button>
      {pages.map((p) => (
        <button
          key={p}
          className={`page-btn${p === page ? " active" : ""}`}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button
        className="page-btn"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        ›
      </button>
    </div>
  );
}
