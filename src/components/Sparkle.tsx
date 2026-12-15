/** Vierzackiger Stern wie im YMC-Logo – kleines Deko-Detail */
export function Sparkle({ className = "", size = 18, delay = 0 }: { className?: string; size?: number; delay?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`twinkle inline-block text-sky ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <path d="M12 0c.7 6.2 5.8 11.3 12 12-6.2.7-11.3 5.8-12 12-.7-6.2-5.8-11.3-12-12C6.2 11.3 11.3 6.2 12 0Z" fill="currentColor" />
    </svg>
  );
}
