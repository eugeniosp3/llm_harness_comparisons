// The single CLAUDE_CODE_CLI mark — a conic-gradient sweep that nods to the watch face
// (ember + ice) over a steel disc. Use this everywhere a logo appears.

type Size = "sm" | "md" | "lg";

export function Logo({
  size = "md",
  withText = false,
  className = "",
}: {
  size?: Size;
  withText?: boolean;
  className?: string;
}) {
  const dims = size === "sm" ? "h-3 w-3" : size === "lg" ? "h-6 w-6" : "h-5 w-5";
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        className={`${dims} rounded-md shrink-0`}
        style={{
          background:
            "conic-gradient(from 200deg at 50% 50%, #ff7a1a, #7ce7ff, #ff7a1a)",
          boxShadow:
            "0 0 0 1px rgba(255,255,255,.15) inset, 0 0 16px -6px rgba(255,122,26,.4)",
        }}
      />
      {withText && (
        <span className="font-display font-semibold tracking-tighter text-[14px]">
          CLAUDE_CODE_CLI
        </span>
      )}
    </span>
  );
}
