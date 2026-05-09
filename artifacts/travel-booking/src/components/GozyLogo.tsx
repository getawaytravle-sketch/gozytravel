'use client';

import { Link } from '@/i18n/navigation';

export function GozyMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gozy-mark-bg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1a8fe8" />
          <stop offset="100%" stopColor="#0057b8" />
        </linearGradient>
      </defs>
      <rect width="36" height="36" rx="10" fill="url(#gozy-mark-bg)" />
      <path d="M8 6L27 13L17 18Z" fill="white" />
      <path d="M8 29L27 13L17 18Z" fill="white" fillOpacity="0.6" />
      <path d="M17 18L8 29L13 25Z" fill="white" fillOpacity="0.9" />
    </svg>
  );
}

export function GozyWordmark({ className }: { className?: string }) {
  return (
    <div className={`flex items-baseline leading-none ${className ?? ''}`}>
      <span className="font-extrabold text-[1.15rem] tracking-tight text-primary leading-none">Gozy</span>
      <span
        className="font-light text-[0.72rem] tracking-[0.18em] uppercase text-foreground/50 leading-none"
        style={{ marginInlineStart: '4px' }}
      >
        Travel
      </span>
    </div>
  );
}

export function GozyLogo({ size = 34 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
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
