'use client';

import Image from 'next/image';
import { Link } from '@/i18n/navigation';

const IMG_W = 1536;
const IMG_H = 1024;

interface GozyLogoProps {
  height?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Full Gozy Travel logo PNG — G-mark + airplane + wordmark + Arabic tagline.
 * Transparent background; works on both light and dark surfaces.
 */
export function GozyLogo({ height = 56, className, priority = false }: GozyLogoProps) {
  return (
    <Image
      src="/images/gozy-logo.png"
      alt="Gozy Travel"
      width={IMG_W}
      height={IMG_H}
      priority={priority}
      className={className}
      style={{ height, width: 'auto', objectFit: 'contain', display: 'block' }}
    />
  );
}

/**
 * GozyMark — brand mark at a compact height.
 * Renders the full logo PNG scaled to the requested size.
 * Use when a square icon was previously shown (admin sidebar, auth header, etc.)
 */
export function GozyMark({ size = 36, priority = false }: { size?: number; priority?: boolean }) {
  return (
    <Image
      src="/images/gozy-logo.png"
      alt="Gozy Travel"
      width={IMG_W}
      height={IMG_H}
      priority={priority}
      style={{ height: size, width: 'auto', objectFit: 'contain', display: 'block', flexShrink: 0 }}
    />
  );
}

/**
 * GozyWordmark — deprecated; wordmark is embedded in the PNG.
 * Kept for backward compatibility, renders nothing.
 */
export function GozyWordmark({ className: _c }: { className?: string }) {
  return null;
}

/**
 * GozyLogoLink — full logo wrapped in a home link; used in Navbar.
 */
export function GozyLogoLink({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={['flex shrink-0 items-center', className].filter(Boolean).join(' ')}
      aria-label="Gozy Travel — Home"
    >
      {/* Desktop: 60px  Mobile: 44px */}
      <span className="hidden md:block"><GozyLogo height={60} priority /></span>
      <span className="md:hidden"><GozyLogo height={44} priority /></span>
    </Link>
  );
}
