'use client';

import { useState } from 'react';
import { Tag, Plus, Edit3, Trash2, Calendar, Plane, Hotel } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, badge, SectionHeader } from '../adminTypes';

interface Deal {
  id: string; title: string; type: 'flight' | 'hotel'; destination: string;
  discount: number; originalPrice: number; salePrice: number;
  expiresAt: string; active: boolean;
}

const MOCK_DEALS: Deal[] = [
  { id: '1', title: 'Dubai Summer Sale',        type: 'flight',  destination: 'Dubai, UAE',       discount: 30, originalPrice: 450,  salePrice: 315, expiresAt: '2026-06-30', active: true },
  { id: '2', title: 'Istanbul Weekend Escape',   type: 'hotel',   destination: 'Istanbul, Turkey', discount: 20, originalPrice: 180,  salePrice: 144, expiresAt: '2026-05-31', active: true },
  { id: '3', title: 'Maldives Luxury Deal',      type: 'hotel',   destination: 'Maldives',         discount: 40, originalPrice: 600,  salePrice: 360, expiresAt: '2026-07-15', active: true },
  { id: '4', title: 'Cairo Explorer Package',    type: 'flight',  destination: 'Cairo, Egypt',     discount: 25, originalPrice: 280,  salePrice: 210, expiresAt: '2026-05-20', active: false },
  { id: '5', title: 'Paris Romantic Getaway',    type: 'hotel',   destination: 'Paris, France',    discount: 15, originalPrice: 350,  salePrice: 297, expiresAt: '2026-08-01', active: true },
];

function toast(msg: string) {
  const el = document.createElement('div');
  el.className = 'fixed top-4 right-4 z-50 bg-white border border-slate-200 text-slate-900 text-sm px-4 py-2.5 rounded-xl shadow-xl';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

export default function TravelDeals({ onNavigate: _ }: SectionProps) {
  const [deals, setDeals] = useState<Deal[]>(MOCK_DEALS);

  function toggleActive(id: string) {
    setDeals(prev => prev.map(d => d.id === id ? { ...d, active: !d.active } : d));
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Travel Deals"
        subtitle={`${deals.filter(d => d.active).length} active deals`}
        action={
          <button onClick={() => toast('Deal creation form — coming soon')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" />Create Deal
          </button>
        }
      />

      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {deals.map(deal => (
          <div key={deal.id} className={`${cardCls} p-5 ${!deal.active ? 'opacity-60' : ''}`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${deal.type === 'flight' ? 'bg-blue-600/10' : 'bg-indigo-600/10'}`}>
                  {deal.type === 'flight' ? <Plane className="w-4 h-4 text-blue-400" /> : <Hotel className="w-4 h-4 text-indigo-400" />}
                </div>
                <span className={deal.type === 'flight' ? badge.blue : badge.purple}>{deal.type}</span>
              </div>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-lg">
                -{deal.discount}%
              </span>
            </div>
            <h4 className="text-sm font-semibold text-slate-900 mb-1">{deal.title}</h4>
            <p className="text-xs text-slate-500 mb-3">{deal.destination}</p>
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-lg font-bold text-slate-900">${deal.salePrice}</span>
              <span className="text-xs text-slate-600 line-through">${deal.originalPrice}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
              <Calendar className="w-3 h-3" />
              Expires {new Date(deal.expiresAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
            <div className="flex items-center gap-2 pt-3 border-t border-slate-200">
              <button onClick={() => toggleActive(deal.id)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  deal.active
                    ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                }`}>
                {deal.active ? 'Deactivate' : 'Activate'}
              </button>
              <button onClick={() => toast('Deal editor — coming soon')}
                className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => { setDeals(prev => prev.filter(d => d.id !== deal.id)); }}
                className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
