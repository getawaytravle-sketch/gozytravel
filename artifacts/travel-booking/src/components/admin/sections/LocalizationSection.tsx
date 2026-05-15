'use client';

import { useState } from 'react';
import { Globe, Save, Search, ChevronDown } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, inputCls, badge, SectionHeader } from '../adminTypes';

const LOCALES = [
  { code: 'ar', label: 'العربية', flag: '🇸🇦', dir: 'rtl' as const },
  { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr' as const },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', dir: 'ltr' as const },
  { code: 'fr', label: 'Français', flag: '🇫🇷', dir: 'ltr' as const },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪', dir: 'ltr' as const },
  { code: 'es', label: 'Español', flag: '🇪🇸', dir: 'ltr' as const },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', dir: 'ltr' as const },
  { code: 'zh', label: '中文', flag: '🇨🇳', dir: 'ltr' as const },
];

const SAMPLE_KEYS: { key: string; en: string; ar: string }[] = [
  { key: 'nav.home',          en: 'Home',             ar: 'الرئيسية' },
  { key: 'nav.flights',       en: 'Flights',          ar: 'رحلات' },
  { key: 'nav.hotels',        en: 'Hotels',           ar: 'فنادق' },
  { key: 'nav.destinations',  en: 'Destinations',     ar: 'وجهات' },
  { key: 'nav.signIn',        en: 'Sign in',          ar: 'تسجيل الدخول' },
  { key: 'hero.headline',     en: 'Find Your Perfect Journey', ar: 'ابحث عن رحلتك المثالية' },
  { key: 'hero.subtitle',     en: 'Best flight and hotel deals worldwide', ar: 'أفضل عروض الطيران والفنادق في العالم' },
  { key: 'footer.newsletter', en: 'Subscribe to our newsletter', ar: 'اشترك في نشرتنا الإخبارية' },
  { key: 'search.flights',    en: 'Search Flights',   ar: 'البحث عن رحلات' },
  { key: 'search.hotels',     en: 'Search Hotels',    ar: 'البحث عن فنادق' },
];

export default function LocalizationSection({ onNavigate: _ }: SectionProps) {
  const [selectedLocale, setLocale] = useState('ar');
  const [search, setSearch]         = useState('');
  const [keys, setKeys]             = useState(SAMPLE_KEYS);
  const [saved, setSaved]           = useState(false);

  const locale = LOCALES.find(l => l.code === selectedLocale)!;
  const filtered = keys.filter(k =>
    !search || k.key.includes(search) || k.en.toLowerCase().includes(search) || (k as Record<string,string>)[selectedLocale]?.toLowerCase().includes(search)
  );

  function updateKey(idx: number, value: string) {
    setKeys(prev => {
      const next = [...prev];
      (next[idx] as Record<string, string>)[selectedLocale] = value;
      return next;
    });
    setSaved(false);
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Localization Manager"
        subtitle="Manage translations across all 8 supported languages"
        action={
          <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Save className="w-4 h-4" />{saved ? 'Saved!' : 'Save Translations'}
          </button>
        }
      />

      {/* Language selector */}
      <div className={`${cardCls} p-4`}>
        <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-3">Select Language to Edit</p>
        <div className="flex flex-wrap gap-2">
          {LOCALES.map(l => (
            <button key={l.code} onClick={() => setLocale(l.code)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
                selectedLocale === l.code
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100 border-transparent'
              }`}>
              <span>{l.flag}</span>
              <span>{l.label}</span>
              {l.dir === 'rtl' && <span className={badge.purple}>RTL</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Translation editor */}
      <div className={`${cardCls} overflow-hidden`}>
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200">
          <Globe className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">
            {locale.flag} {locale.label} Translations
          </h3>
          <div className="relative ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search keys…" className="bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-48" />
          </div>
        </div>
        <div className="divide-y divide-slate-200">
          <div className="grid grid-cols-3 px-5 py-2 bg-slate-50 text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
            <span>Key</span>
            <span>English (Reference)</span>
            <span>{locale.flag} {locale.label}</span>
          </div>
          {filtered.map((k, i) => (
            <div key={k.key} className="grid grid-cols-3 px-5 py-3 gap-3 hover:bg-slate-50 items-center">
              <span className="text-xs font-mono text-slate-500">{k.key}</span>
              <span className="text-xs text-slate-400">{k.en}</span>
              <input
                value={(k as Record<string,string>)[selectedLocale] ?? ''}
                onChange={e => updateKey(i, e.target.value)}
                dir={locale.dir}
                className="bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full"
              />
            </div>
          ))}
        </div>
        <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between">
          <p className="text-xs text-slate-600">Showing {filtered.length} of {keys.length} translation keys</p>
          <button className="text-xs text-blue-400 hover:text-blue-300 transition-colors">Export JSON ↗</button>
        </div>
      </div>
    </div>
  );
}
