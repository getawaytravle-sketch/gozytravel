'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import AdminShell from '@/components/admin/AdminShell';

const INACTIVITY_MS = 30 * 60 * 1000;

export default function DashboardPage() {
  const [adminEmail, setAdminEmail] = useState('');
  const [ready, setReady]           = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const logout = useCallback(async (reason?: string) => {
    try { await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' }); } catch { /* ignore */ }
    window.location.replace(reason ? `/admin/login?reason=${reason}` : '/admin/login?reason=logout');
  }, []);

  // Inactivity auto-logout
  useEffect(() => {
    const reset = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => void logout('timeout'), INACTIVITY_MS);
    };
    reset();
    const events = ['mousemove', 'keydown', 'click', 'touchstart'] as const;
    events.forEach(ev => window.addEventListener(ev, reset, { passive: true }));
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach(ev => window.removeEventListener(ev, reset));
    };
  }, [logout]);

  // Auth check
  useEffect(() => {
    fetch('/api/admin/verify', { credentials: 'include' })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: { email?: string }) => {
        setAdminEmail(data.email ?? '');
        setReady(true);
      })
      .catch(() => window.location.replace('/admin/login'));
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#080a0f] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg width="40" height="40" viewBox="0 0 100 100" fill="none">
            <rect width="100" height="100" rx="22" fill="#0057B8" />
            <path d="M 14 76 L 78 16 L 86 82 L 44 52 Z" fill="white" />
            <path d="M 14 76 L 44 52" stroke="white" strokeWidth="3.5" strokeOpacity="0.35" strokeLinecap="round" />
            <path d="M 44 52 L 65 68 L 86 82 Z" fill="white" fillOpacity="0.45" />
          </svg>
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Loading control center…</p>
        </div>
      </div>
    );
  }

  return <AdminShell adminEmail={adminEmail} onLogout={() => void logout()} />;
}
