'use client';

import { useState } from 'react';
import { Globe, Search, Save, Eye, FileText, Link, AlertCircle, CheckCircle } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, inputCls, SectionHeader } from '../adminTypes';

const PAGES = [
  { path: '/', label: 'Home' },
  { path: '/flights', label: 'Flights' },
  { path: '/hotels', label: 'Hotels' },
  { path: '/destinations', label: 'Destinations' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
];

interface PageMeta {
  title: string; description: string; keywords: string; ogImage: string;
}

const DEFAULT_META: Record<string, PageMeta> = {
  '/':            { title: 'Gozy Travel — Find Your Perfect Journey', description: 'Best flight and hotel deals in Saudi Arabia, the Gulf, and worldwide.', keywords: 'flights, hotels, travel, booking, Saudi Arabia', ogImage: '/og-home.jpg' },
  '/flights':     { title: 'Search Flights — Gozy Travel',            description: 'Search and compare cheap flights from hundreds of airlines.',           keywords: 'cheap flights, flight search, airline tickets',   ogImage: '/og-flights.jpg' },
  '/hotels':      { title: 'Find Hotels — Gozy Travel',               description: 'Book top-rated hotels worldwide at the best prices.',                   keywords: 'hotel booking, best hotels, cheap hotels',         ogImage: '/og-hotels.jpg' },
  '/destinations':{ title: 'Top Destinations — Gozy Travel',          description: 'Explore popular travel destinations and plan your perfect trip.',        keywords: 'travel destinations, popular places, travel guide', ogImage: '/og-destinations.jpg' },
  '/about':       { title: 'About Us — Gozy Travel',                  description: 'Learn about Gozy Travel — your premium travel booking partner.',        keywords: 'about Gozy Travel, travel company',                ogImage: '/og-about.jpg' },
  '/contact':     { title: 'Contact Us — Gozy Travel',                description: 'Get in touch with the Gozy Travel team for support and inquiries.',     keywords: 'contact, support, Gozy Travel help',               ogImage: '/og-contact.jpg' },
};

export default function SeoManager({ onNavigate: _ }: SectionProps) {
  const [selectedPage, setPage] = useState('/');
  const [meta, setMeta]         = useState<Record<string, PageMeta>>(DEFAULT_META);
  const [saved, setSaved]       = useState(false);

  const current = meta[selectedPage] ?? { title: '', description: '', keywords: '', ogImage: '' };

  function update(field: keyof PageMeta, value: string) {
    setMeta(prev => ({ ...prev, [selectedPage]: { ...prev[selectedPage]!, [field]: value } }));
    setSaved(false);
  }

  const titleLen = current.title.length;
  const descLen  = current.description.length;

  return (
    <div className="space-y-5">
      <SectionHeader
        title="SEO Manager"
        subtitle="Meta tags, Open Graph, and page-level SEO settings"
        action={
          <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Save className="w-4 h-4" />{saved ? 'Saved!' : 'Save Changes'}
          </button>
        }
      />

      <div className="grid lg:grid-cols-4 gap-5">
        {/* Page selector */}
        <div className="lg:col-span-1 space-y-1">
          <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-2 px-1">Pages</p>
          {PAGES.map(({ path, label }) => (
            <button
              key={path}
              onClick={() => setPage(path)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                selectedPage === path
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        {/* Meta editor */}
        <div className="lg:col-span-3 space-y-4">
          <div className={`${cardCls} p-5 space-y-4`}>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />Meta Tags — {selectedPage}
            </h3>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-slate-500 font-medium">Page Title</label>
                <span className={`text-[10px] ${titleLen > 60 ? 'text-red-400' : titleLen > 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {titleLen}/60
                </span>
              </div>
              <input value={current.title} onChange={e => update('title', e.target.value)}
                placeholder="Page title…" className={inputCls} />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-slate-500 font-medium">Meta Description</label>
                <span className={`text-[10px] ${descLen > 160 ? 'text-red-400' : descLen > 140 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {descLen}/160
                </span>
              </div>
              <textarea value={current.description} onChange={e => update('description', e.target.value)}
                placeholder="Meta description…" rows={3}
                className="bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/40 w-full resize-none" />
            </div>

            <div>
              <label className="text-xs text-slate-500 font-medium mb-1 block">Keywords (comma-separated)</label>
              <input value={current.keywords} onChange={e => update('keywords', e.target.value)}
                placeholder="keyword1, keyword2, keyword3…" className={inputCls} />
            </div>
          </div>

          {/* Open Graph */}
          <div className={`${cardCls} p-5 space-y-4`}>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Link className="w-4 h-4 text-slate-400" />Open Graph Settings
            </h3>
            <div>
              <label className="text-xs text-slate-500 font-medium mb-1 block">OG Image URL</label>
              <input value={current.ogImage} onChange={e => update('ogImage', e.target.value)}
                placeholder="/og-image.jpg" className={inputCls} />
            </div>
          </div>

          {/* SERP preview */}
          <div className={`${cardCls} p-5`}>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2 mb-4">
              <Eye className="w-4 h-4 text-slate-400" />Google SERP Preview
            </h3>
            <div className="bg-white rounded-lg p-4 max-w-lg">
              <p className="text-[13px] text-blue-700 font-medium truncate">{current.title || 'Page Title'}</p>
              <p className="text-xs text-green-700 mt-0.5">https://gozytravel.com{selectedPage}</p>
              <p className="text-xs text-gray-600 mt-1 line-clamp-2">{current.description || 'Page description will appear here.'}</p>
            </div>
          </div>

          {/* SEO score */}
          <div className={`${cardCls} p-4`}>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">SEO Health Check</h3>
            <div className="space-y-2">
              {[
                { ok: titleLen >= 30 && titleLen <= 60, label: 'Title length (30–60 chars)' },
                { ok: descLen >= 120 && descLen <= 160, label: 'Description length (120–160 chars)' },
                { ok: current.keywords.split(',').filter(k => k.trim()).length >= 3, label: 'At least 3 keywords' },
                { ok: current.ogImage.length > 0, label: 'OG image set' },
              ].map(({ ok, label }) => (
                <div key={label} className={`flex items-center gap-2 text-xs ${ok ? 'text-emerald-400' : 'text-slate-600'}`}>
                  {ok ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
