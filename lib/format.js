// Small shared formatting helpers (safe to use on client and server).

export function formatSlot(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDay(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function nextOpenSlot(mentor) {
  const now = Date.now();
  const open = (mentor.slots || [])
    .filter((s) => s.status === "open" && new Date(s.start).getTime() > now)
    .sort((a, b) => new Date(a.start) - new Date(b.start));
  return open[0] || null;
}

export function openSlotsThisWeek(mentor) {
  const now = Date.now();
  const weekEnd = now + 7 * 24 * 60 * 60 * 1000;
  return (mentor.slots || []).filter((s) => {
    const t = new Date(s.start).getTime();
    return s.status === "open" && t > now && t <= weekEnd;
  }).length;
}
