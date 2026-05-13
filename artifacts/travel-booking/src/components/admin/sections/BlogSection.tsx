'use client';

import { useState } from 'react';
import { FileText, Plus, Edit3, Trash2, Eye, Calendar, Tag, Search } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, inputCls, badge, SectionHeader } from '../adminTypes';

interface Article {
  id: string; title: string; slug: string; excerpt: string;
  category: string; author: string; publishedAt: string | null;
  status: 'draft' | 'published' | 'scheduled'; views: number;
}

const MOCK_ARTICLES: Article[] = [
  { id: '1', title: 'Top 10 Hidden Gems in the Middle East',     slug: 'hidden-gems-middle-east',     excerpt: 'Discover lesser-known destinations that will take your breath away.',         category: 'Destinations', author: 'Gozy Team', publishedAt: '2026-04-15', status: 'published', views: 3240 },
  { id: '2', title: 'How to Find the Cheapest Flights to Dubai', slug: 'cheapest-flights-dubai',       excerpt: 'Insider tips and tricks to score the best flight deals to Dubai.',             category: 'Tips & Tricks', author: 'Gozy Team', publishedAt: '2026-04-22', status: 'published', views: 5120 },
  { id: '3', title: 'Istanbul in 3 Days: The Ultimate Itinerary', slug: 'istanbul-3-days-itinerary', excerpt: 'Make the most of your Istanbul trip with our curated 3-day guide.',            category: 'Guides',       author: 'Gozy Team', publishedAt: '2026-05-01', status: 'published', views: 1890 },
  { id: '4', title: 'Budget Luxury: 5-Star Hotels Under $200',   slug: 'budget-luxury-hotels',        excerpt: 'Yes, you can stay in a luxury hotel without breaking the bank.',              category: 'Hotels',       author: 'Gozy Team', publishedAt: null,         status: 'draft',     views: 0    },
  { id: '5', title: 'Ramadan Travel Guide 2026',                  slug: 'ramadan-travel-guide-2026',   excerpt: 'Everything travelers need to know about traveling during Ramadan.',           category: 'Guides',       author: 'Gozy Team', publishedAt: '2026-05-20', status: 'scheduled',views: 0    },
];

function toast(msg: string) {
  const el = document.createElement('div');
  el.className = 'fixed top-4 right-4 z-50 bg-[#0f1117] border border-[#1e2030] text-white text-sm px-4 py-2.5 rounded-xl shadow-xl';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

export default function BlogSection({ onNavigate: _ }: SectionProps) {
  const [articles, setArticles] = useState<Article[]>(MOCK_ARTICLES);
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState<'all' | 'published' | 'draft' | 'scheduled'>('all');

  const filtered = articles.filter(a =>
    (filter === 'all' || a.status === filter) &&
    (!search || a.title.toLowerCase().includes(search.toLowerCase()))
  );

  function deleteArticle(id: string) {
    if (confirm('Delete this article?')) setArticles(prev => prev.filter(a => a.id !== id));
  }

  const statusBadge = (s: Article['status']) =>
    s === 'published' ? badge.green : s === 'scheduled' ? badge.amber : badge.slate;

  const totalViews = articles.filter(a => a.status === 'published').reduce((sum, a) => sum + a.views, 0);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Blog & Articles"
        subtitle={`${articles.filter(a => a.status === 'published').length} published · ${totalViews.toLocaleString()} total views`}
        action={
          <button onClick={() => toast('Article editor — coming soon')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" />New Article
          </button>
        }
      />

      {/* Filters */}
      <div className={`${cardCls} p-4 flex flex-wrap gap-3`}>
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles…" className={`${inputCls} pl-9`} />
        </div>
        <div className="flex gap-1 p-1 bg-[#080a0f] border border-[#1e2030] rounded-lg">
          {(['all','published','draft','scheduled'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                filter === f ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'
              }`}>{f}</button>
          ))}
        </div>
      </div>

      {/* Articles table */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e2030]">
                {['Title', 'Category', 'Status', 'Views', 'Published', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id} className="border-b border-[#1a1d28] hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-4 min-w-[200px]">
                    <p className="text-sm font-medium text-slate-200 truncate max-w-[280px]">{a.title}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[280px] mt-0.5">{a.excerpt}</p>
                  </td>
                  <td className="px-4 py-4">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Tag className="w-3 h-3" />{a.category}
                    </span>
                  </td>
                  <td className="px-4 py-4"><span className={statusBadge(a.status)}>{a.status}</span></td>
                  <td className="px-4 py-4 text-slate-300 font-medium tabular-nums">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3 text-slate-600" />{a.views.toLocaleString()}</span>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-500">
                    {a.publishedAt
                      ? <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(a.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      : '—'}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => toast('Article editor — coming soon')} className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"><Edit3 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => deleteArticle(a.id)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
