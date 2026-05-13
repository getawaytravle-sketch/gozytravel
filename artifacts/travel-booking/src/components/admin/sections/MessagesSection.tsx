'use client';

import { useEffect, useState } from 'react';
import { MessageSquare, ChevronDown, ChevronUp, Mail, User, Calendar } from 'lucide-react';
import type { ContactMessage, SectionProps } from '../adminTypes';
import { apiFetch, fmt, cardCls, badge, SectionEmpty, SectionLoader, SectionHeader } from '../adminTypes';

export default function MessagesSection({ onNavigate: _ }: SectionProps) {
  const [msgs, setMsgs]       = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExp]    = useState<string | null>(null);
  const [read, setRead]       = useState<Set<string>>(new Set());

  useEffect(() => {
    apiFetch<ContactMessage[]>('/api/admin/messages')
      .then(setMsgs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function toggle(id: string) {
    setExp(prev => prev === id ? null : id);
    setRead(prev => new Set([...prev, id]));
  }

  const unread = msgs.filter(m => !read.has(m.id)).length;

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Contact Messages"
        subtitle={`${msgs.length} total · ${unread} unread`}
      />

      {loading ? <SectionLoader /> : msgs.length === 0 ? (
        <div className={`${cardCls}`}>
          <SectionEmpty icon={MessageSquare} title="No messages yet" description="Contact form submissions will appear here." />
        </div>
      ) : (
        <div className="space-y-2">
          {msgs.map(m => {
            const isUnread = !read.has(m.id);
            const isOpen   = expanded === m.id;
            return (
              <div key={m.id} className={`${cardCls} overflow-hidden transition-all ${isOpen ? 'border-blue-500/30' : ''}`}>
                <button
                  onClick={() => toggle(m.id)}
                  className="w-full flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors text-left"
                >
                  <div className="w-9 h-9 rounded-full bg-[#1e2030] flex items-center justify-center text-sm font-bold text-slate-300 shrink-0">
                    {m.firstName[0]}{m.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {isUnread && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />}
                      <p className={`text-sm font-medium truncate ${isUnread ? 'text-white' : 'text-slate-300'}`}>
                        {m.firstName} {m.lastName}
                      </p>
                      <span className={badge.slate}>{m.email}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{m.subject}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-slate-600 hidden sm:block">{fmt(m.createdAt)}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 border-t border-[#1e2030]">
                    <div className="pt-4 grid sm:grid-cols-3 gap-3 mb-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <User className="w-3.5 h-3.5" />
                        <span>{m.firstName} {m.lastName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Mail className="w-3.5 h-3.5" />
                        <a href={`mailto:${m.email}`} className="text-blue-400 hover:underline">{m.email}</a>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Calendar className="w-3.5 h-3.5" />{fmt(m.createdAt)}
                      </div>
                    </div>
                    <div className="bg-[#080a0f] border border-[#1e2030] rounded-lg p-4">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Subject: {m.subject}</p>
                      <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{m.message}</p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
                        className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors">
                        <Mail className="w-3.5 h-3.5" />Reply via Email
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
