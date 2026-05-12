'use client';

import { Link } from '@/i18n/navigation';

export function GozyMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="mark-gloss" cx="30%" cy="22%" r="55%">
          <stop offset="0%" stopColor="white" stopOpacity="0.08" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Background — 22% corner radius for premium app-icon quality */}
      <rect width="100" height="100" rx="22" fill="#0057B8" />
      <rect width="100" height="100" rx="22" fill="url(#mark-gloss)" />
      {/* Plane body — upper-right pointing */}
      <path d="M 14 76 L 78 16 L 86 82 L 44 52 Z" fill="white" />
      {/* Wing crease — 3-D paper fold depth */}
      <path
        d="M 14 76 L 44 52"
        stroke="white"
        strokeWidth="3.5"
        strokeOpacity="0.35"
        strokeLinecap="round"
      />
      {/* Tail fold highlight */}
      <path d="M 44 52 L 65 68 L 86 82 Z" fill="white" fillOpacity="0.45" />
    </svg>
  );
}

export function GozyWordmark({ className }: { className?: string }) {
  return (
    <div className={`flex items-baseline leading-none gap-[3px] ${className ?? ''}`}>
      <span className="font-extrabold text-[1.1rem] tracking-[-0.02em] text-primary leading-none">
        Gozy
      </span>
      <span className="font-medium text-[0.7rem] tracking-[0.14em] uppercase text-foreground/40 leading-none">
        Travel
      </span>
    </div>
  );
}

export function GozyLogo({ size = 34 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <GozyMark size={size} />
      <GozyWordmark />
    </div>
  );
}

export function GozyLogoLink({ className }: { className?: string }) {
  return (
    <Link href="/" className={`flex shrink-0 ${className ?? ''}`} aria-label="Gozy Travel — Home">
      <GozyLogo />
    </Link>
  );
}
