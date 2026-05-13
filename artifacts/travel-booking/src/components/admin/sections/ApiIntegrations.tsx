'use client';

import { useState } from 'react';
import { Plug, CheckCircle, AlertCircle, ExternalLink, Key, RefreshCw } from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import { cardCls, badge, SectionHeader } from '../adminTypes';

interface Integration {
  id: string; name: string; description: string; category: string;
  status: 'connected' | 'disconnected' | 'error'; docs: string;
  icon: string; fields: { label: string; value: string; masked?: boolean }[];
}

const INTEGRATIONS: Integration[] = [
  {
    id: 'travelpayouts', name: 'Travelpayouts', description: 'Affiliate links for flights and hotels — earn commissions on every booking.', category: 'Affiliate',
    status: 'connected', docs: 'https://travelpayouts.com', icon: '✈️',
    fields: [{ label: 'Partner Marker', value: '12345', masked: false }, { label: 'API Token', value: 'tp_••••••••••••••••', masked: true }],
  },
  {
    id: 'openweather', name: 'OpenWeather API', description: 'Real-time weather data for destination pages and travel planning.', category: 'Weather',
    status: 'connected', docs: 'https://openweathermap.org/api', icon: '🌤️',
    fields: [{ label: 'API Key', value: '••••••••••••••••••••••••••••••••', masked: true }],
  },
  {
    id: 'resend', name: 'Resend', description: 'Transactional email delivery — password resets, newsletters, verification.', category: 'Email',
    status: 'connected', docs: 'https://resend.com', icon: '📧',
    fields: [{ label: 'API Key', value: 're_••••••••••••••••', masked: true }, { label: 'From Email', value: 'support@gozytravel.com', masked: false }],
  },
  {
    id: 'google-analytics', name: 'Google Analytics 4', description: 'Advanced visitor analytics, conversion tracking, and audience insights.', category: 'Analytics',
    status: 'disconnected', docs: 'https://analytics.google.com', icon: '📊',
    fields: [{ label: 'Measurement ID', value: '', masked: false }],
  },
  {
    id: 'stripe', name: 'Stripe Payments', description: 'Accept direct payments for premium features and subscription plans.', category: 'Payments',
    status: 'disconnected', docs: 'https://stripe.com', icon: '💳',
    fields: [{ label: 'Public Key', value: '', masked: false }, { label: 'Secret Key', value: '', masked: true }],
  },
  {
    id: 'mapbox', name: 'Mapbox', description: 'Interactive maps for destination pages and route visualization.', category: 'Maps',
    status: 'disconnected', docs: 'https://mapbox.com', icon: '🗺️',
    fields: [{ label: 'Access Token', value: '', masked: true }],
  },
];

const CATEGORY_BADGE: Record<string, string> = {
  Affiliate: badge.blue, Weather: badge.cyan ?? badge.blue, Email: badge.green,
  Analytics: badge.purple, Payments: badge.amber, Maps: badge.slate,
};

export default function ApiIntegrations({ onNavigate: _ }: SectionProps) {
  const [integrations, setIntegrations] = useState(INTEGRATIONS);
  const [testing, setTesting] = useState<string | null>(null);

  function testConnection(id: string) {
    setTesting(id);
    setTimeout(() => {
      setIntegrations(prev => prev.map(i => i.id === id ? { ...i, status: i.status === 'connected' ? 'connected' : 'error' } : i));
      setTesting(null);
    }, 1500);
  }

  function toast(msg: string) {
    const el = document.createElement('div');
    el.className = 'fixed top-4 right-4 z-50 bg-[#0f1117] border border-[#1e2030] text-white text-sm px-4 py-2.5 rounded-xl shadow-xl';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }

  const connected = integrations.filter(i => i.status === 'connected').length;

  return (
    <div className="space-y-5">
      <SectionHeader
        title="API Integrations"
        subtitle={`${connected} of ${integrations.length} services connected`}
      />

      <div className="grid lg:grid-cols-2 gap-4">
        {integrations.map(integration => (
          <div key={integration.id} className={`${cardCls} p-5 ${integration.status === 'error' ? 'border-red-500/20' : ''}`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{integration.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white">{integration.name}</p>
                    <span className={CATEGORY_BADGE[integration.category] ?? badge.slate}>{integration.category}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {integration.status === 'connected'
                      ? <><CheckCircle className="w-3 h-3 text-emerald-400" /><span className={badge.green}>Connected</span></>
                      : integration.status === 'error'
                      ? <><AlertCircle className="w-3 h-3 text-red-400" /><span className={badge.red}>Error</span></>
                      : <><AlertCircle className="w-3 h-3 text-slate-600" /><span className={badge.slate}>Not configured</span></>}
                  </div>
                </div>
              </div>
              <a href={integration.docs} target="_blank" rel="noopener noreferrer"
                className="p-1.5 text-slate-600 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors">
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <p className="text-xs text-slate-500 mb-4">{integration.description}</p>

            {/* Fields */}
            <div className="space-y-2 mb-4">
              {integration.fields.map(field => (
                <div key={field.label}>
                  <label className="text-[10px] text-slate-600 font-medium uppercase tracking-wider">{field.label}</label>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="relative flex-1">
                      <Key className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-600" />
                      <input
                        defaultValue={field.value}
                        type={field.masked ? 'password' : 'text'}
                        placeholder={field.value ? undefined : 'Enter value…'}
                        onChange={() => {}}
                        className="bg-[#080a0f] border border-[#1e2030] text-slate-400 text-xs rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full font-mono"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#1e2030]">
              <button
                onClick={() => testConnection(integration.id)}
                disabled={testing === integration.id}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1e2030] hover:bg-[#2a2d40] text-slate-300 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${testing === integration.id ? 'animate-spin' : ''}`} />
                Test Connection
              </button>
              <button
                onClick={() => toast(`${integration.name} settings saved`)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
