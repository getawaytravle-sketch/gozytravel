'use client';

import { useState } from 'react';
import { Palette, Save, Eye, Type, Sun, Moon, Upload } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, badge, SectionHeader } from '../adminTypes';

interface BrandConfig {
  primaryColor: string; accentColor: string; fontFamily: string;
  defaultTheme: 'light' | 'dark' | 'system'; logoText: string; tagline: string;
  faviconEmoji: string; borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

const PRESETS = [
  { name: 'Ocean Blue (Default)', primary: '#0057B8', accent: '#0ea5e9' },
  { name: 'Midnight Purple',      primary: '#7c3aed', accent: '#a78bfa' },
  { name: 'Emerald Green',        primary: '#059669', accent: '#34d399' },
  { name: 'Sunset Orange',        primary: '#ea580c', accent: '#fb923c' },
  { name: 'Rose Red',             primary: '#e11d48', accent: '#fb7185' },
];

const FONTS = ['Plus Jakarta Sans', 'Inter', 'Sora', 'DM Sans', 'Nunito', 'Poppins'];

export default function AppearanceBranding({ onNavigate: _ }: SectionProps) {
  const [config, setConfig] = useState<BrandConfig>({
    primaryColor: '#0057B8', accentColor: '#0ea5e9', fontFamily: 'Plus Jakarta Sans',
    defaultTheme: 'system', logoText: 'Gozy Travel', tagline: 'Find Your Perfect Journey',
    faviconEmoji: '✈️', borderRadius: 'xl',
  });
  const [saved, setSaved]   = useState(false);
  const [preview, setPreview] = useState<'light' | 'dark'>('dark');

  function update<K extends keyof BrandConfig>(key: K, value: BrandConfig[K]) {
    setConfig(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function applyPreset(preset: typeof PRESETS[0]) {
    setConfig(prev => ({ ...prev, primaryColor: preset.primary, accentColor: preset.accent }));
    setSaved(false);
  }

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function toast(msg: string) {
    const el = document.createElement('div');
    el.className = 'fixed top-4 right-4 z-50 bg-white border border-slate-200 text-slate-900 text-sm px-4 py-2.5 rounded-xl shadow-xl';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Appearance & Branding"
        subtitle="Logo, colors, typography and theme settings"
        action={
          <button onClick={save}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Save className="w-4 h-4" />{saved ? 'Saved!' : 'Save Changes'}
          </button>
        }
      />

      <div className="grid xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-5">
          {/* Logo & identity */}
          <div className={`${cardCls} p-5`}>
            <div className="flex items-center gap-2 mb-5">
              <Type className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">Brand Identity</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Site Name</label>
                <input value={config.logoText} onChange={e => update('logoText', e.target.value)}
                  className="bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 w-full" />
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Tagline</label>
                <input value={config.tagline} onChange={e => update('tagline', e.target.value)}
                  className="bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 w-full" />
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Favicon Emoji</label>
                <input value={config.faviconEmoji} onChange={e => update('faviconEmoji', e.target.value)}
                  className="bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 w-full" maxLength={2} />
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Font Family</label>
                <select value={config.fontFamily} onChange={e => update('fontFamily', e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full">
                  {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="text-xs text-slate-500 font-medium mb-2 block">Logo Upload</label>
              <button onClick={() => toast('Logo upload — coming soon')}
                className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
                <Upload className="w-4 h-4" />Upload Custom Logo (SVG / PNG)
              </button>
            </div>
          </div>

          {/* Colors */}
          <div className={`${cardCls} p-5`}>
            <div className="flex items-center gap-2 mb-5">
              <Palette className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">Brand Colors</h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Primary Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={config.primaryColor} onChange={e => update('primaryColor', e.target.value)}
                    className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer bg-transparent" />
                  <input value={config.primaryColor} onChange={e => update('primaryColor', e.target.value)}
                    className="bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 flex-1" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium mb-1 block">Accent Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={config.accentColor} onChange={e => update('accentColor', e.target.value)}
                    className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer bg-transparent" />
                  <input value={config.accentColor} onChange={e => update('accentColor', e.target.value)}
                    className="bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 flex-1" />
                </div>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-3">Color Presets</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map(p => (
                <button key={p.name} onClick={() => applyPreset(p)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                    config.primaryColor === p.primary
                      ? 'border-blue-500/40 bg-blue-500/10 text-blue-400'
                      : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-900'
                  }`}>
                  <span className="w-3 h-3 rounded-full" style={{ background: p.primary }} />
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div className={`${cardCls} p-5`}>
            <div className="flex items-center gap-2 mb-5">
              <Sun className="w-4 h-4 text-slate-400" />
              <h3 className="text-sm font-semibold text-slate-900">Default Theme</h3>
            </div>
            <div className="flex gap-3">
              {(['light', 'dark', 'system'] as const).map(theme => (
                <button key={theme} onClick={() => update('defaultTheme', theme)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium capitalize transition-all ${
                    config.defaultTheme === theme
                      ? 'border-blue-500/40 bg-blue-500/10 text-blue-400'
                      : 'border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}>
                  {theme === 'light' ? <Sun className="w-4 h-4" /> : theme === 'dark' ? <Moon className="w-4 h-4" /> : <Palette className="w-4 h-4" />}
                  {theme === 'system' ? 'System' : theme.charAt(0).toUpperCase() + theme.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview panel */}
        <div className="space-y-4">
          <div className={`${cardCls} p-4`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Eye className="w-4 h-4 text-slate-400" />Preview
              </h3>
              <div className="flex gap-1">
                {(['light', 'dark'] as const).map(m => (
                  <button key={m} onClick={() => setPreview(m)}
                    className={`p-1.5 rounded-lg text-xs transition-colors ${preview === m ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-700'}`}>
                    {m === 'light' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Navbar preview */}
            <div className={`rounded-xl overflow-hidden border ${preview === 'dark' ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-200'}`}>
              <div className={`flex items-center gap-2 px-3 py-2.5 border-b ${preview === 'dark' ? 'border-slate-200' : 'border-slate-100'}`}>
                <div className="w-5 h-5 rounded flex items-center justify-center shrink-0" style={{ background: config.primaryColor }}>
                  <svg width="10" height="10" viewBox="0 0 36 36" fill="none"><path d="M8 24 L28 8 L32 32 L18 21 Z" fill="white"/></svg>
                </div>
                <span className={`text-xs font-bold ${preview === 'dark' ? 'text-white' : 'text-slate-900'}`} style={{ fontFamily: config.fontFamily }}>{config.logoText}</span>
                <div className="ml-auto flex gap-1">
                  {['Home','Flights','Hotels'].map(l => (
                    <span key={l} className={`text-[10px] px-2 py-1 rounded ${preview === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>{l}</span>
                  ))}
                </div>
              </div>

              {/* Hero preview */}
              <div className="p-4" style={{ background: preview === 'dark' ? '#080a0f' : '#f8fafc' }}>
                <div className="rounded-lg p-4 text-center" style={{ background: config.primaryColor + '15', border: `1px solid ${config.primaryColor}30` }}>
                  <p className="text-sm font-bold mb-1" style={{ color: config.primaryColor, fontFamily: config.fontFamily }}>{config.logoText}</p>
                  <p className="text-[10px]" style={{ color: preview === 'dark' ? '#94a3b8' : '#475569', fontFamily: config.fontFamily }}>{config.tagline}</p>
                  <div className="mt-3 px-3 py-1.5 rounded-lg text-[10px] font-medium text-white inline-block" style={{ background: config.primaryColor }}>
                    Search Flights
                  </div>
                </div>
              </div>
            </div>

            {/* Color swatches */}
            <div className="flex items-center gap-2 mt-3">
              <span className="w-8 h-8 rounded-lg border border-slate-200" style={{ background: config.primaryColor }} />
              <span className="w-8 h-8 rounded-lg border border-slate-200" style={{ background: config.accentColor }} />
              <div className="flex-1">
                <p className="text-[10px] text-slate-600">{config.fontFamily}</p>
                <p className="text-xs text-slate-400 font-medium">{config.primaryColor}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
