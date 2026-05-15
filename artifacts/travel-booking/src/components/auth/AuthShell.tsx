'use client';

import type { ReactNode } from 'react';
import { GozyMark } from '@/components/GozyLogo';

interface AuthShellProps {
  subtitle?: string;
  dir?: 'rtl' | 'ltr';
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({ subtitle, dir = 'ltr', children, footer }: AuthShellProps) {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 50% -10%, #0d1a3a 0%, #060a14 60%)' }}
      dir={dir}
    >
      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      {/* Glow */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,87,184,0.12) 0%, transparent 70%)' }}
      />

      <div className="w-full max-w-sm relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <GozyMark size={40} />
            <div className="flex items-baseline gap-[3px]">
              <span className="font-extrabold text-[1.3rem] tracking-[-0.02em] text-white leading-none">Gozy</span>
              <span className="font-medium text-[0.68rem] tracking-[0.14em] uppercase text-white/40 leading-none">Travel</span>
            </div>
          </div>
          {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
        </div>

        {/* Card */}
        <div
          style={{
            background: 'rgba(255,255,255,0.035)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '20px',
            boxShadow: '0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
          }}
          className="p-8"
        >
          {children}
        </div>

        {/* Footer */}
        {footer && <div className="mt-6 text-center">{footer}</div>}

        {/* Default copyright */}
        {!footer && (
          <p className="mt-6 text-center text-xs text-slate-600">
            © {new Date().getFullYear()} Gozy Travel ·{' '}
            <a href="mailto:support@gozytravel.com" className="hover:text-slate-400 transition-colors">
              support@gozytravel.com
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
