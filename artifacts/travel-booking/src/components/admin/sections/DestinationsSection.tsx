'use client';

import { useEffect, useState } from 'react';
import { MapPin, Plus, Search, Edit3, Trash2, Star } from 'lucide-react';
import type { Destination, SectionProps } from '../adminTypes';
import { cardCls, inputCls, badge, SectionEmpty, SectionLoader, SectionHeader } from '../adminTypes';

export default function DestinationsSection({ onNavigate: _ }: SectionProps) {
  const [dests, setDests]   = useState<Destination[]>([]);
  const [loading, setLoad]  = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/destinations/popular', { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then((d: Destination[]) => setDests(d))
      .catch(() => {})
      .finally(() => setLoad(false));
  }, []);

  const filtered = dests.filter(d =>
    !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase())
  );

  function toast(msg: string) {
    const el = document.createElement('div');
    el.className = 'fixed top-4 right-4 z-50 bg-[#0f1117] border border-[#1e2030] text-white text-sm px-4 py-2.5 rounded-xl shadow-xl';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Destinations Manager"
        subtitle={`${dests.length} destinations worldwide`}
        action={
          <button onClick={() => toast('Full destination editor coming in next release')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" />Add Destination
          </button>
        }
      />

      <div className={`${cardCls} p-4`}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search destinations…" className={`${inputCls} pl-9`} />
        </div>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        {loading ? <SectionLoader /> : filtered.length === 0 ? (
          <SectionEmpty icon={MapPin} title="No destinations found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e2030]">
                  {['Destination', 'Slug', 'Country', 'Flight Price', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(dest => (
                  <tr key={dest.id} className="border-b border-[#1a1d28] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center">
                          <MapPin className="w-4 h-4 text-blue-400" />
                        </div>
                        <span className="font-medium text-slate-200">{dest.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{dest.slug}</td>
                    <td className="px-4 py-3 text-slate-300">{dest.country}</td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-emerald-400">
                        {dest.flightPrice.toLocaleString()} {dest.currency}
                      </span>
                    </td>
                    <td className="px-4 py-3"><span className={badge.green}>Active</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => toast('Destination editor — coming soon')}
                          className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => toast('Delete requires confirmation — coming soon')}
                          className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => toast('Set as featured — coming soon')}
                          className="p-1.5 text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors">
                          <Star className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
