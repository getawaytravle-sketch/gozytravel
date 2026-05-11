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
      <rect width="36" height="36" rx="9" fill="#0057B8" />
      <path d="M8 24 L28 8 L19 28 L15 19 Z" fill="white" />
      <path d="M15 19 L19 28 L21 23 Z" fill="white" fillOpacity="0.5" />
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
