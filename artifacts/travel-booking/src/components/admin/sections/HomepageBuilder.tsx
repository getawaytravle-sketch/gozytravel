'use client';

import { useState } from 'react';
import { PanelTop, GripVertical, Eye, EyeOff, Edit3, Save } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, badge, SectionHeader } from '../adminTypes';

interface Section {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
  order: number;
}

const DEFAULT_SECTIONS: Section[] = [
  { id: 'hero',         label: 'Hero Banner',          description: 'Main hero with search box, background image, headline', enabled: true,  order: 1 },
  { id: 'destinations', label: 'Popular Destinations',  description: 'Grid of top destination cards with prices',             enabled: true,  order: 2 },
  { id: 'why-choose',   label: 'Why Choose Us',         description: 'Feature highlights and trust signals',                  enabled: true,  order: 3 },
  { id: 'hotels',       label: 'Trending Hotels',       description: 'Horizontally scrollable hotel cards',                   enabled: true,  order: 4 },
  { id: 'testimonials', label: 'Testimonials Marquee',  description: 'Auto-scrolling customer review banners',                enabled: true,  order: 5 },
  { id: 'newsletter',   label: 'Newsletter Signup',     description: 'Email capture section with CTA',                        enabled: true,  order: 6 },
  { id: 'deals',        label: 'Special Deals Banner',  description: 'Promotional deal highlight section',                    enabled: false, order: 7 },
  { id: 'blog',         label: 'Latest Articles',       description: 'Blog preview cards — requires Blog module',             enabled: false, order: 8 },
];

export default function HomepageBuilder({ onNavigate: _ }: SectionProps) {
  const [sections, setSections] = useState<Section[]>(DEFAULT_SECTIONS);
  const [saved, setSaved]       = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);

  function toggleSection(id: string) {
    setSections(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
    setSaved(false);
  }

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Homepage Builder"
        subtitle="Reorder and toggle homepage sections"
        action={
          <button onClick={save}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Save className="w-4 h-4" />
            {saved ? 'Saved!' : 'Save Layout'}
          </button>
        }
      />

      <div className={`${cardCls} p-4`}>
        <p className="text-xs text-slate-500">
          Drag sections to reorder them on the homepage. Toggle visibility with the eye icon. Changes are applied immediately after saving.
        </p>
      </div>

      {/* Hero settings */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-4">
          <Edit3 className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Hero Settings</h3>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Headline</label>
            <input defaultValue="Find Your Perfect Journey"
              className="bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full" />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Subtitle</label>
            <input defaultValue="Best flight and hotel deals worldwide — book now"
              className="bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full" />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Default Tab</label>
            <select className="bg-slate-50 border border-slate-200 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40">
              <option>Flights</option>
              <option>Hotels</option>
            </select>
          </div>
        </div>
      </div>

      {/* Section list */}
      <div className="space-y-2">
        {sections.sort((a, b) => a.order - b.order).map((section, i) => (
          <div
            key={section.id}
            draggable
            onDragStart={() => setDragging(section.id)}
            onDragOver={e => { e.preventDefault(); }}
            onDrop={() => {
              if (!dragging || dragging === section.id) return;
              setSections(prev => {
                const from = prev.find(s => s.id === dragging)!;
                const to   = prev.find(s => s.id === section.id)!;
                const fromOrder = from.order;
                const toOrder   = to.order;
                return prev.map(s => {
                  if (s.id === dragging) return { ...s, order: toOrder };
                  if (s.id === section.id) return { ...s, order: fromOrder };
                  return s;
                });
              });
              setDragging(null);
              setSaved(false);
            }}
            className={`${cardCls} p-4 flex items-center gap-4 cursor-grab active:cursor-grabbing transition-all ${
              !section.enabled ? 'opacity-50' : ''
            } ${dragging === section.id ? 'border-blue-500/40 bg-blue-500/5' : 'hover:border-slate-300'}`}
          >
            <GripVertical className="w-4 h-4 text-slate-700 shrink-0" />
            <div className="w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-500 shrink-0">
              {i + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-slate-200">{section.label}</p>
                {!section.enabled && <span className={badge.slate}>Hidden</span>}
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">{section.description}</p>
            </div>
            <button
              onClick={() => toggleSection(section.id)}
              className={`p-2 rounded-lg transition-colors ${
                section.enabled
                  ? 'text-emerald-400 hover:bg-emerald-500/10'
                  : 'text-slate-600 hover:text-slate-400 hover:bg-slate-100'
              }`}
            >
              {section.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
