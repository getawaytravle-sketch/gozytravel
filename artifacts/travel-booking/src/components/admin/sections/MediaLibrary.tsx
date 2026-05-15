'use client';

import { useState } from 'react';
import { Images, Upload, Search, Grid3X3, List, Download, Trash2, Copy } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, inputCls, badge, SectionHeader } from '../adminTypes';

interface MediaItem {
  id: string; name: string; type: 'image'; url: string;
  size: string; dimensions: string; category: string; uploadedAt: string;
}

const CATEGORIES = ['All', 'Destinations', 'Hotels', 'Hero', 'Blog', 'Logos'];

const MOCK_MEDIA: MediaItem[] = [
  { id: '1',  name: 'hero-background.jpg',   type: 'image', url: 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=400&q=60', size: '2.4 MB', dimensions: '1920×1080', category: 'Hero',         uploadedAt: '2026-04-10' },
  { id: '2',  name: 'dubai-skyline.jpg',      type: 'image', url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&q=60', size: '1.8 MB', dimensions: '1600×900',  category: 'Destinations', uploadedAt: '2026-04-12' },
  { id: '3',  name: 'istanbul-view.jpg',      type: 'image', url: 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=400&q=60', size: '1.5 MB', dimensions: '1600×900',  category: 'Destinations', uploadedAt: '2026-04-13' },
  { id: '4',  name: 'luxury-hotel-lobby.jpg', type: 'image', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=60', size: '2.1 MB', dimensions: '1920×1080', category: 'Hotels',       uploadedAt: '2026-04-14' },
  { id: '5',  name: 'paris-eiffel.jpg',       type: 'image', url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&q=60', size: '1.2 MB', dimensions: '1200×800',  category: 'Destinations', uploadedAt: '2026-04-15' },
  { id: '6',  name: 'gozy-logo.svg',          type: 'image', url: '/logo.svg',                                                                 size: '12 KB',  dimensions: 'Vector',    category: 'Logos',        uploadedAt: '2026-03-01' },
  { id: '7',  name: 'maldives-beach.jpg',     type: 'image', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=60', size: '3.1 MB', dimensions: '2400×1600', category: 'Destinations', uploadedAt: '2026-04-20' },
  { id: '8',  name: 'hotel-pool.jpg',         type: 'image', url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&q=60', size: '1.9 MB', dimensions: '1600×1067', category: 'Hotels',       uploadedAt: '2026-04-21' },
];

function toast(msg: string) {
  const el = document.createElement('div');
  el.className = 'fixed top-4 right-4 z-50 bg-white border border-slate-200 text-slate-900 text-sm px-4 py-2.5 rounded-xl shadow-xl';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

export default function MediaLibrary({ onNavigate: _ }: SectionProps) {
  const [media, setMedia]       = useState<MediaItem[]>(MOCK_MEDIA);
  const [view, setView]         = useState<'grid' | 'list'>('grid');
  const [search, setSearch]     = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = media.filter(m =>
    (category === 'All' || m.category === category) &&
    (!search || m.name.toLowerCase().includes(search.toLowerCase()))
  );

  const totalSize = '18.4 MB';

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Media Library"
        subtitle={`${media.length} files · ${totalSize} total`}
        action={
          <button onClick={() => toast('File upload — coming soon')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Upload className="w-4 h-4" />Upload Files
          </button>
        }
      />

      {/* Controls */}
      <div className={`${cardCls} p-4 flex flex-wrap items-center gap-3`}>
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search files…" className={`${inputCls} pl-9`} />
        </div>
        <div className="flex gap-1">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                category === c ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}>{c}</button>
          ))}
        </div>
        <div className="flex gap-1 ml-auto">
          <button onClick={() => setView('grid')} className={`p-1.5 rounded-lg transition-colors ${view === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`}><Grid3X3 className="w-4 h-4" /></button>
          <button onClick={() => setView('list')} className={`p-1.5 rounded-lg transition-colors ${view === 'list' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`}><List className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Grid view */}
      {view === 'grid' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filtered.map(item => (
            <div key={item.id}
              onClick={() => setSelected(selected === item.id ? null : item.id)}
              className={`${cardCls} overflow-hidden cursor-pointer transition-all hover:border-slate-300 ${selected === item.id ? 'border-blue-500/50 ring-1 ring-blue-500/30' : ''}`}>
              <div className="aspect-square bg-slate-50 overflow-hidden">
                {item.url.startsWith('http') ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.url} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Images className="w-8 h-8 text-slate-700" />
                  </div>
                )}
              </div>
              <div className="p-2">
                <p className="text-[10px] text-slate-400 truncate">{item.name}</p>
                <p className="text-[9px] text-slate-600">{item.size}</p>
              </div>
              {selected === item.id && (
                <div className="flex items-center gap-1 px-2 pb-2">
                  <button onClick={e => { e.stopPropagation(); void navigator.clipboard.writeText(item.url); toast('URL copied!'); }}
                    className="flex-1 text-[10px] text-blue-400 hover:text-blue-300 flex items-center justify-center gap-1 py-1 rounded bg-blue-500/10">
                    <Copy className="w-2.5 h-2.5" />Copy URL
                  </button>
                  <button onClick={e => { e.stopPropagation(); setMedia(prev => prev.filter(m => m.id !== item.id)); setSelected(null); }}
                    className="p-1 text-red-400 hover:bg-red-500/10 rounded transition-colors">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* List view */}
      {view === 'list' && (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  {['File', 'Category', 'Dimensions', 'Size', 'Uploaded', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} className="border-b border-slate-200 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded overflow-hidden bg-slate-100 shrink-0">
                          {item.url.startsWith('http') && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.url} alt="" className="w-full h-full object-cover" loading="lazy" />
                          )}
                        </div>
                        <span className="text-xs text-slate-600 truncate max-w-[200px]">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className={badge.blue}>{item.category}</span></td>
                    <td className="px-4 py-3 text-xs text-slate-500">{item.dimensions}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{item.size}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{item.uploadedAt}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { void navigator.clipboard.writeText(item.url); toast('URL copied!'); }}
                          className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"><Copy className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setMedia(prev => prev.filter(m => m.id !== item.id))}
                          className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
