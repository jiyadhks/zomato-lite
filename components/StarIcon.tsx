// A plain visual star used to display and pick ratings. No logic, just drawing.
export default function StarIcon({
  filled,
  tone = "accent",
  className = "h-7 w-7",
}: {
  filled: boolean;
  tone?: "accent" | "white";
  className?: string;
}) {
  const colour = tone === "white" ? "#ffffff" : filled ? "var(--accent)" : "var(--muted)";
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.3l-5.8 3.06 1.11-6.46-4.7-4.58 6.49-.94L12 2.5z"
        fill={filled ? colour : "none"}
        stroke={colour}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
