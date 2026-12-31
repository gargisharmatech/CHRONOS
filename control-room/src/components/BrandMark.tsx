interface BrandMarkProps {
  className?: string;
}

/** CHRONOS brand mark: a split temporal hexagon with clock hands and an orbit dot. */
export function BrandMark({ className = "size-9" }: BrandMarkProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="chronos-mark-gradient" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <path
        d="M24 3.5 41.5 13.5v21L24 44.5 6.5 34.5v-21L24 3.5Z"
        fill="rgba(56,189,248,0.07)"
        stroke="url(#chronos-mark-gradient)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M24 9v30" stroke="url(#chronos-mark-gradient)" strokeWidth="1.4" strokeDasharray="2.5 3" opacity="0.65" />
      <path d="M24 15v9.2l6 3.6" stroke="#e0f2fe" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="24.2" r="2.2" fill="#38bdf8" />
      <circle cx="36" cy="13.4" r="2" fill="#34d399" />
    </svg>
  );
}
