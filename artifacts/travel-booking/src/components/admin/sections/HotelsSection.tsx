'use client';

import { useEffect, useState } from 'react';
import { Hotel, Plus, Search, Edit3, Trash2, Star } from 'lucide-react';
import type { HotelItem, SectionProps } from '../adminTypes';
import { cardCls, inputCls, badge, SectionEmpty, SectionLoader, SectionHeader } from '../adminTypes';

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1,2,3,4,5].map(i => <Star key={i} className={`w-3 h-3 ${i <= n ? 'text-amber-400 fill-amber-400' : 'text-slate-700 fill-slate-700'}`} />)}
    </span>
  );
}

export default function HotelsSection({ onNavigate: _ }: SectionProps) {
  const [hotels, setHotels] = useState<HotelItem[]>([]);
  const [loading, setLoad]  = useState(true);
  const [search, setSearch] = useState('');
  const [starFilter, setStar] = useState('');

  useEffect(() => {
    fetch('/api/hotels/trending', { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then((d: HotelItem[]) => setHotels(d))
      .catch(() => {})
      .finally(() => setLoad(false));
  }, []);

  const filtered = hotels.filter(h =>
    (!starFilter || h.stars === parseInt(starFilter)) &&
    (!search || h.name.toLowerCase().includes(search.toLowerCase()) || h.city.toLowerCase().includes(search.toLowerCase()))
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
        title="Hotels Manager"
        subtitle={`${hotels.length} properties listed`}
        action={
          <button onClick={() => toast('Hotel editor — coming in next release')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" />Add Hotel
          </button>
        }
      />

      <div className={`${cardCls} p-4 flex flex-wrap gap-3`}>
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search hotels…" className={`${inputCls} pl-9`} />
        </div>
        <select value={starFilter} onChange={e => setStar(e.target.value)}
          className="bg-[#080a0f] border border-[#1e2030] text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40">
          <option value="">All stars</option>
          {[5,4,3,2,1].map(s => <option key={s} value={s}>{s} ★</option>)}
        </select>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        {loading ? <SectionLoader /> : filtered.length === 0 ? (
          <SectionEmpty icon={Hotel} title="No hotels found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1e2030]">
                  {['Hotel', 'Location', 'Stars', 'Rating', 'Price/night', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(hotel => (
                  <tr key={hotel.id} className="border-b border-[#1a1d28] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center">
                          <Hotel className="w-4 h-4 text-indigo-400" />
                        </div>
                        <span className="font-medium text-slate-200 truncate max-w-[180px]">{hotel.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">{hotel.city}, {hotel.country}</td>
                    <td className="px-4 py-3"><Stars n={hotel.stars} /></td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                        <Star className="w-3 h-3 fill-amber-400" />{hotel.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-emerald-400 font-semibold text-xs">${hotel.price}</td>
                    <td className="px-4 py-3"><span className={badge.green}>Active</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => toast('Hotel editor — coming soon')}
                          className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => toast('Delete requires confirmation — coming soon')}
                          className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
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
