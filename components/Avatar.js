// Small circular initials avatar used in the mentor console and inline spots.
export default function Avatar({ mentor, size = 44 }) {
  return (
    <div
      className="avatar"
      style={{
        background: mentor.color || "#14402b",
        width: size,
        height: size,
        fontSize: Math.round(size / 2.7),
      }}
      aria-hidden="true"
    >
      {mentor.initials}
    </div>
  );
}
