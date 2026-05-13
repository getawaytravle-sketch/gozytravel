'use client';

import { useEffect, useState } from 'react';
import { Bell, Download, Search, Globe, Calendar } from 'lucide-react';
import type { Subscriber, SectionProps } from '../adminTypes';
import { apiFetch, fmtShort, LOCALE_NAMES, cardCls, inputCls, badge, SectionEmpty, SectionLoader, SectionHeader } from '../adminTypes';

export default function NewsletterSection({ onNavigate: _ }: SectionProps) {
  const [subs, setSubs]     = useState<Subscriber[]>([]);
  const [loading, setLoad]  = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch<Subscriber[]>('/api/admin/subscribers')
      .then(setSubs)
      .catch(() => {})
      .finally(() => setLoad(false));
  }, []);

  function exportCSV() {
    const a = document.createElement('a');
    a.href = '/api/admin/subscribers/export';
    a.download = '';
    a.click();
  }

  const filtered = subs.filter(s => !search || s.email.toLowerCase().includes(search.toLowerCase()));

  const byLocale = subs.reduce<Record<string, number>>((acc, s) => {
    acc[s.locale] = (acc[s.locale] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Newsletter"
        subtitle={`${subs.length.toLocaleString()} subscribers`}
        action={
          <button onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Download className="w-4 h-4" />Export CSV
          </button>
        }
      />

      {/* Locale breakdown */}
      {Object.keys(byLocale).length > 0 && (
        <div className={`${cardCls} p-4`}>
          <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-3">By Language</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(byLocale).sort((a, b) => b[1] - a[1]).map(([locale, count]) => (
              <div key={locale} className="flex items-center gap-1.5 bg-[#080a0f] border border-[#1e2030] rounded-lg px-2.5 py-1.5">
                <Globe className="w-3 h-3 text-slate-600" />
                <span className="text-xs text-slate-300">{LOCALE_NAMES[locale] ?? locale}</span>
                <span className="text-xs font-bold text-blue-400">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className={`${cardCls} p-4`}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search email…" className={`${inputCls} pl-9`} />
        </div>
      </div>

      {/* Table */}
      <div className={`${cardCls} overflow-hidden`}>
        {loading ? <SectionLoader /> : filtered.length === 0 ? (
          <SectionEmpty icon={Bell} title="No subscribers" description={search ? 'No match found.' : 'Subscribers will appear as users sign up.'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e2030]">
                  {['Email', 'Language', 'Subscribed'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={i} className="border-b border-[#1a1d28] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-blue-600/20 border border-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
                          {s.email[0]?.toUpperCase()}
                        </div>
                        <span className="text-slate-200 text-sm">{s.email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={badge.blue}>{LOCALE_NAMES[s.locale] ?? s.locale}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar className="w-3 h-3" />{fmtShort(s.subscribedAt)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
