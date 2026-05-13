'use client';

import { useState } from 'react';
import { Bell, Mail, MessageSquare, ShieldAlert, Users, Save, Toggle } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, badge, SectionHeader } from '../adminTypes';

interface NotifSetting { id: string; label: string; description: string; email: boolean; push: boolean; }

const SETTINGS: NotifSetting[] = [
  { id: 'new_user',      label: 'New User Registration',   description: 'When a new user signs up',                    email: true,  push: true  },
  { id: 'new_message',   label: 'New Contact Message',     description: 'When someone submits the contact form',        email: true,  push: true  },
  { id: 'new_review',    label: 'New Review Submitted',    description: 'When a user submits a review for moderation',  email: true,  push: false },
  { id: 'review_flagged',label: 'Review Flagged as Spam',  description: 'When a review is auto-flagged',                email: false, push: true  },
  { id: 'new_subscriber',label: 'New Newsletter Signup',   description: 'When someone subscribes to the newsletter',    email: false, push: false },
  { id: 'security_alert',label: 'Security Alert',          description: 'Suspicious login attempts or failed auth',     email: true,  push: true  },
  { id: 'affiliate_milestone', label: 'Revenue Milestone', description: 'When affiliate revenue hits a threshold',      email: true,  push: false },
  { id: 'system_error',  label: 'System Errors',           description: 'API errors or service degradation',            email: true,  push: true  },
];

const ICON_MAP: Record<string, React.ElementType> = {
  new_user: Users, new_message: MessageSquare, new_review: Bell, review_flagged: ShieldAlert,
  new_subscriber: Mail, security_alert: ShieldAlert, affiliate_milestone: Bell, system_error: ShieldAlert,
};

export default function NotificationsSection({ onNavigate: _ }: SectionProps) {
  const [settings, setSettings] = useState<NotifSetting[]>(SETTINGS);
  const [saved, setSaved]       = useState(false);
  const [emailAddr, setEmailAddr] = useState('admin@gozytravel.com');

  function toggle(id: string, type: 'email' | 'push') {
    setSettings(prev => prev.map(s => s.id === id ? { ...s, [type]: !s[type] } : s));
    setSaved(false);
  }

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Notifications"
        subtitle="Configure admin notification preferences"
        action={
          <button onClick={save}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Save className="w-4 h-4" />{saved ? 'Saved!' : 'Save Settings'}
          </button>
        }
      />

      {/* Email config */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-4">
          <Mail className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-white">Notification Email</h3>
        </div>
        <input
          value={emailAddr} onChange={e => setEmailAddr(e.target.value)}
          className="bg-[#080a0f] border border-[#1e2030] text-white placeholder-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full max-w-sm"
          placeholder="admin@gozytravel.com"
        />
        <p className="text-xs text-slate-500 mt-2">Admin email notifications will be sent to this address via Resend.</p>
      </div>

      {/* Notification matrix */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="grid grid-cols-[1fr,80px,80px] px-5 py-3 border-b border-[#1e2030] text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
          <span>Event</span>
          <span className="text-center flex items-center justify-center gap-1"><Mail className="w-3 h-3" />Email</span>
          <span className="text-center flex items-center justify-center gap-1"><Bell className="w-3 h-3" />Push</span>
        </div>
        <div className="divide-y divide-[#1a1d28]">
          {settings.map(s => {
            const Icon = ICON_MAP[s.id] ?? Bell;
            return (
              <div key={s.id} className="grid grid-cols-[1fr,80px,80px] px-5 py-4 hover:bg-white/[0.02] items-center">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#1e2030] flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">{s.label}</p>
                    <p className="text-xs text-slate-500">{s.description}</p>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button
                    onClick={() => toggle(s.id, 'email')}
                    className={`w-9 h-5 rounded-full transition-colors relative ${s.email ? 'bg-blue-600' : 'bg-[#1e2030]'}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${s.email ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </button>
                </div>
                <div className="flex justify-center">
                  <button
                    onClick={() => toggle(s.id, 'push')}
                    className={`w-9 h-5 rounded-full transition-colors relative ${s.push ? 'bg-blue-600' : 'bg-[#1e2030]'}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${s.push ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
