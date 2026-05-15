'use client';

import { useState } from 'react';
import { Settings, Globe, Mail, DollarSign, Save, AlertTriangle, Shield, Smartphone } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, inputCls, badge, SectionHeader } from '../adminTypes';

interface SystemConfig {
  siteName: string; siteUrl: string; supportEmail: string; defaultLocale: string;
  defaultCurrency: string; maintenanceMode: boolean; analyticsId: string;
  twitterHandle: string; instagramHandle: string; tikTokHandle: string;
  maxSearchResults: number; sessionTimeout: number;
}

const DEFAULT_CONFIG: SystemConfig = {
  siteName: 'Gozy Travel', siteUrl: 'https://gozytravel.com', supportEmail: 'support@gozytravel.com',
  defaultLocale: 'ar', defaultCurrency: 'USD', maintenanceMode: false,
  analyticsId: '', twitterHandle: '@gozytravel', instagramHandle: '@gozytravel',
  tikTokHandle: '@gozytravel', maxSearchResults: 20, sessionTimeout: 30,
};

export default function SystemSettings({ onNavigate: _ }: SectionProps) {
  const [config, setConfig] = useState<SystemConfig>(DEFAULT_CONFIG);
  const [saved, setSaved]   = useState(false);

  function update<K extends keyof SystemConfig>(key: K, value: SystemConfig[K]) {
    setConfig(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <SectionHeader
        title="System Settings"
        subtitle="Global platform configuration and preferences"
        action={
          <button onClick={save}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Save className="w-4 h-4" />{saved ? 'Saved!' : 'Save All Settings'}
          </button>
        }
      />

      {/* Site identity */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-5">
          <Globe className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Site Identity</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Site Name</label>
            <input value={config.siteName} onChange={e => update('siteName', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Site URL</label>
            <input value={config.siteUrl} onChange={e => update('siteUrl', e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Support Email</label>
            <input value={config.supportEmail} onChange={e => update('supportEmail', e.target.value)} type="email" className={inputCls} />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Analytics ID (GA4)</label>
            <input value={config.analyticsId} onChange={e => update('analyticsId', e.target.value)} placeholder="G-XXXXXXXXXX" className={inputCls} />
          </div>
        </div>
      </div>

      {/* Regional settings */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-5">
          <DollarSign className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Regional Settings</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Default Language</label>
            <select value={config.defaultLocale} onChange={e => update('defaultLocale', e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full">
              {[['ar','🇸🇦 Arabic'],['en','🇬🇧 English'],['tr','🇹🇷 Turkish'],['fr','🇫🇷 French'],['de','🇩🇪 German'],['es','🇪🇸 Spanish'],['ru','🇷🇺 Russian'],['zh','🇨🇳 Chinese']].map(([code,label]) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Default Currency</label>
            <select value={config.defaultCurrency} onChange={e => update('defaultCurrency', e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full">
              {['USD','EUR','GBP','SAR','AED','TRY'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Max Search Results</label>
            <input type="number" value={config.maxSearchResults} onChange={e => update('maxSearchResults', parseInt(e.target.value))} min={10} max={100} className={inputCls} />
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1 block">Admin Session Timeout (min)</label>
            <input type="number" value={config.sessionTimeout} onChange={e => update('sessionTimeout', parseInt(e.target.value))} min={5} max={120} className={inputCls} />
          </div>
        </div>
      </div>

      {/* Social media */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-5">
          <Smartphone className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-900">Social Media Handles</h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { key: 'twitterHandle',   label: 'X / Twitter' },
            { key: 'instagramHandle', label: 'Instagram' },
            { key: 'tikTokHandle',    label: 'TikTok' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="text-xs text-slate-500 font-medium mb-1 block">{label}</label>
              <input value={(config as unknown as Record<string,string>)[key] ?? ''} onChange={e => update(key as keyof SystemConfig, e.target.value as never)} className={inputCls} />
            </div>
          ))}
        </div>
      </div>

      {/* Maintenance mode */}
      <div className={`${cardCls} p-5 ${config.maintenanceMode ? 'border-amber-500/30' : ''}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${config.maintenanceMode ? 'bg-amber-100' : 'bg-slate-100'}`}>
              <AlertTriangle className={`w-4 h-4 ${config.maintenanceMode ? 'text-amber-400' : 'text-slate-600'}`} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Maintenance Mode</p>
              <p className="text-xs text-slate-500 mt-0.5">Temporarily disable the site for visitors</p>
            </div>
          </div>
          <button
            onClick={() => update('maintenanceMode', !config.maintenanceMode)}
            className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${config.maintenanceMode ? 'bg-amber-500' : 'bg-slate-200'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${config.maintenanceMode ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>
        {config.maintenanceMode && (
          <div className={`mt-3 flex items-center gap-2 ${badge.amber} text-xs`}>
            <AlertTriangle className="w-3 h-3" />
            Maintenance mode is ACTIVE — visitors will see a maintenance page
          </div>
        )}
      </div>
    </div>
  );
}
