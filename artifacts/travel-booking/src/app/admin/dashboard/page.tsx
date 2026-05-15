'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { useAuthLocale } from '@/hooks/useAuthLocale';
import { adminShellMessages } from '@/lib/adminShellMessages';
import { GozyMark } from '@/components/GozyLogo';

const INACTIVITY_MS = 30 * 60 * 1000;

export default function DashboardPage() {
  const [adminEmail, setAdminEmail] = useState('');
  const [ready, setReady]           = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { locale } = useAuthLocale();
  const adminT = adminShellMessages[locale] ?? adminShellMessages['en']!;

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
          <GozyMark size={40} />
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">{adminT.loadingDashboard}</p>
        </div>
      </div>
    );
  }

  return <AdminShell adminEmail={adminEmail} onLogout={() => void logout()} />;
}
