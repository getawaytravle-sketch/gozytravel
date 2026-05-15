'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Plug, CheckCircle, AlertCircle, Clock, RefreshCw, Plus, Trash2, Pencil,
  ToggleLeft, ToggleRight, ExternalLink, Key, Globe, ChevronDown, X, Eye,
  EyeOff, Activity, Zap,
} from 'lucide-react';
import type { SectionProps } from '../adminTypes';
import {
  cardCls, badge, SectionHeader, inputCls, btnPrimary, btnGhost,
  apiFetch, fmt,
} from '../adminTypes';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Integration {
  id: number;
  name: string;
  type: string;
  category: string;
  description: string | null;
  icon: string | null;
  apiKeyMasked: string | null;
  apiSecretMasked: string | null;
  baseUrl: string | null;
  status: string;
  enabled: boolean;
  lastTestedAt: string | null;
  lastTestResult: string | null;
  createdAt: string;
  updatedAt: string;
}

interface LogEntry {
  integrationId: number;
  integrationName: string;
  ok: boolean;
  message: string;
  ts: string;
}

// ── Integration templates ─────────────────────────────────────────────────────
interface Template {
  name: string; category: string; icon: string; description: string;
  docsUrl: string; showApiKey: boolean; showApiSecret: boolean; showBaseUrl: boolean;
  apiKeyLabel: string; apiSecretLabel: string; baseUrlLabel: string;
}

const TEMPLATES: Record<string, Template> = {
  travelpayouts: {
    name: 'Travelpayouts', category: 'Affiliate', icon: '✈️',
    description: 'Affiliate links for flights and hotels — earn commissions on every booking.',
    docsUrl: 'https://travelpayouts.com',
    showApiKey: true, showApiSecret: false, showBaseUrl: false,
    apiKeyLabel: 'API Token', apiSecretLabel: '', baseUrlLabel: '',
  },
  openweather: {
    name: 'OpenWeather', category: 'Weather', icon: '🌤️',
    description: 'Real-time weather data for destination pages and travel planning.',
    docsUrl: 'https://openweathermap.org/api',
    showApiKey: true, showApiSecret: false, showBaseUrl: false,
    apiKeyLabel: 'API Key', apiSecretLabel: '', baseUrlLabel: '',
  },
  resend: {
    name: 'Resend', category: 'Email', icon: '📧',
    description: 'Transactional email delivery — password resets, newsletters, verification.',
    docsUrl: 'https://resend.com',
    showApiKey: true, showApiSecret: false, showBaseUrl: false,
    apiKeyLabel: 'API Key', apiSecretLabel: '', baseUrlLabel: '',
  },
  google_analytics: {
    name: 'Google Analytics 4', category: 'Analytics', icon: '📊',
    description: 'Advanced visitor analytics, conversion tracking, and audience insights.',
    docsUrl: 'https://analytics.google.com',
    showApiKey: false, showApiSecret: false, showBaseUrl: true,
    apiKeyLabel: '', apiSecretLabel: '', baseUrlLabel: 'Measurement ID (G-XXXXXXXX)',
  },
  stripe: {
    name: 'Stripe Payments', category: 'Payments', icon: '💳',
    description: 'Accept direct payments for premium features and subscription plans.',
    docsUrl: 'https://stripe.com',
    showApiKey: true, showApiSecret: true, showBaseUrl: false,
    apiKeyLabel: 'Publishable Key', apiSecretLabel: 'Secret Key', baseUrlLabel: '',
  },
  mapbox: {
    name: 'Mapbox', category: 'Maps', icon: '🗺️',
    description: 'Interactive maps for destination pages and route visualization.',
    docsUrl: 'https://mapbox.com',
    showApiKey: true, showApiSecret: false, showBaseUrl: false,
    apiKeyLabel: 'Access Token', apiSecretLabel: '', baseUrlLabel: '',
  },
  custom: {
    name: 'Custom API', category: 'Custom', icon: '🔌',
    description: 'Connect any REST API with custom credentials.',
    docsUrl: '',
    showApiKey: true, showApiSecret: true, showBaseUrl: true,
    apiKeyLabel: 'API Key', apiSecretLabel: 'API Secret', baseUrlLabel: 'Base URL',
  },
};

const CATEGORY_BADGE: Record<string, string> = {
  Affiliate: badge.blue, Weather: badge.blue, Email: badge.green,
  Analytics: badge.purple, Payments: badge.amber, Maps: badge.slate, Custom: badge.slate,
};

const STATUS: Record<string, { dot: string; text: string; badgeCls: string; label: string }> = {
  active:  { dot: 'bg-emerald-400', text: 'text-emerald-400', badgeCls: badge.green,  label: 'Active' },
  error:   { dot: 'bg-red-400',     text: 'text-red-400',     badgeCls: badge.red,    label: 'Error' },
  unknown: { dot: 'bg-slate-600',   text: 'text-slate-500',   badgeCls: badge.slate,  label: 'Not tested' },
};

// ── Main component ────────────────────────────────────────────────────────────
export default function ApiIntegrations({ onNavigate: _ }: SectionProps) {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading]           = useState(true);
  const [testing, setTesting]           = useState<number | null>(null);
  const [toggling, setToggling]         = useState<number | null>(null);
  const [deleting, setDeleting]         = useState<number | null>(null);
  const [logs, setLogs]                 = useState<LogEntry[]>([]);
  const [showLogs, setShowLogs]         = useState(false);
  const [showAdd, setShowAdd]           = useState(false);
  const [addType, setAddType]           = useState<string | null>(null);
  const [editTarget, setEditTarget]     = useState<Integration | null>(null);
  const [fetchErr, setFetchErr]         = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<Integration[]>('/api/admin/integrations');
      setIntegrations(data);
      setFetchErr(null);
    } catch { setFetchErr('Failed to load integrations'); }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function handleTest(id: number, name: string) {
    setTesting(id);
    try {
      const r = await apiFetch<{ ok: boolean; message: string; status: string }>(
        `/api/admin/integrations/${id}/test`, { method: 'POST' },
      );
      setIntegrations(prev => prev.map(i =>
        i.id === id ? { ...i, status: r.status, lastTestedAt: new Date().toISOString(), lastTestResult: r.message } : i,
      ));
      pushLog({ integrationId: id, integrationName: name, ok: r.ok, message: r.message, ts: new Date().toISOString() });
    } catch (e) {
      pushLog({ integrationId: id, integrationName: name, ok: false, message: e instanceof Error ? e.message : 'Request failed', ts: new Date().toISOString() });
    }
    setTesting(null);
  }

  function pushLog(entry: LogEntry) {
    setLogs(prev => [entry, ...prev.slice(0, 19)]);
  }

  async function handleToggle(id: number) {
    setToggling(id);
    try {
      const updated = await apiFetch<Integration>(`/api/admin/integrations/${id}/toggle`, { method: 'POST' });
      setIntegrations(prev => prev.map(i => i.id === id ? updated : i));
    } catch { /* silently ignore */ }
    setToggling(null);
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await apiFetch(`/api/admin/integrations/${id}`, { method: 'DELETE' });
      setIntegrations(prev => prev.filter(i => i.id !== id));
    } catch { /* silently ignore */ }
    setDeleting(null);
  }

  function handleSaved(integration: Integration, isNew: boolean) {
    if (isNew) setIntegrations(prev => [integration, ...prev]);
    else setIntegrations(prev => prev.map(i => i.id === integration.id ? integration : i));
    setShowAdd(false);
    setAddType(null);
    setEditTarget(null);
  }

  const activeCount  = integrations.filter(i => i.status === 'active' && i.enabled).length;
  const errorCount   = integrations.filter(i => i.status === 'error').length;
  const disabledCount = integrations.filter(i => !i.enabled).length;

  return (
    <div className="space-y-5">
      <SectionHeader
        title="API Integrations"
        subtitle={`${activeCount} active · ${errorCount} error${errorCount !== 1 ? 's' : ''} · ${integrations.length} total`}
        action={
          <button onClick={() => { setAddType(null); setShowAdd(true); }} className={btnPrimary}>
            <Plus className="w-4 h-4" />
            Add Integration
          </button>
        }
      />

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: integrations.length, cls: 'text-slate-900' },
          { label: 'Active', value: activeCount, cls: 'text-emerald-400' },
          { label: 'Errors', value: errorCount, cls: errorCount > 0 ? 'text-red-400' : 'text-slate-500' },
          { label: 'Disabled', value: disabledCount, cls: 'text-slate-500' },
        ].map(s => (
          <div key={s.label} className={`${cardCls} p-4 text-center`}>
            <p className={`text-2xl font-bold tabular-nums ${s.cls}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {fetchErr && (
        <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
          {fetchErr}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-slate-500 py-10 text-center animate-pulse">Loading integrations…</div>
      ) : integrations.length === 0 ? (
        /* Empty state with template grid */
        <div className="space-y-4">
          <div className={`${cardCls} p-6 text-center`}>
            <Plug className="w-8 h-8 text-slate-700 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-900 mb-1">No integrations configured</p>
            <p className="text-xs text-slate-500 mb-4">Connect third-party services to power your platform.</p>
            <button onClick={() => setShowAdd(true)} className={btnPrimary + ' mx-auto'}>
              <Plus className="w-4 h-4" /> Add First Integration
            </button>
          </div>
          <p className="text-xs text-slate-600 text-center">Quick-add from templates:</p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(TEMPLATES).filter(([k]) => k !== 'custom').map(([type, tpl]) => (
              <button key={type}
                onClick={() => { setAddType(type); setShowAdd(true); }}
                className={`${cardCls} p-4 text-left hover:border-blue-500/40 transition-colors`}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xl">{tpl.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-slate-900 leading-none">{tpl.name}</p>
                    <span className={`mt-1 inline-block ${CATEGORY_BADGE[tpl.category] ?? badge.slate}`}>{tpl.category}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{tpl.description}</p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-4">
          {integrations.map(i => (
            <IntegrationCard
              key={i.id}
              integration={i}
              testing={testing === i.id}
              toggling={toggling === i.id}
              deleting={deleting === i.id}
              onTest={() => handleTest(i.id, i.name)}
              onToggle={() => handleToggle(i.id)}
              onEdit={() => setEditTarget(i)}
              onDelete={() => handleDelete(i.id, i.name)}
            />
          ))}
          {/* Add more tile */}
          <button onClick={() => { setAddType(null); setShowAdd(true); }}
            className={`${cardCls} p-5 border-dashed hover:border-blue-500/40 transition-colors flex flex-col items-center justify-center gap-2 text-slate-600 hover:text-slate-400 min-h-[180px]`}>
            <Plus className="w-6 h-6" />
            <span className="text-sm font-medium">Add Integration</span>
          </button>
        </div>
      )}

      {/* Activity log */}
      {logs.length > 0 && (
        <div className={cardCls}>
          <button
            onClick={() => setShowLogs(v => !v)}
            className="w-full flex items-center justify-between px-5 py-3 text-sm text-slate-600 hover:text-slate-900 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              <span>Activity Log</span>
              <span className={badge.slate}>{logs.length}</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${showLogs ? 'rotate-180' : ''}`} />
          </button>
          {showLogs && (
            <div className="border-t border-slate-200 divide-y divide-slate-200 max-h-64 overflow-y-auto">
              {logs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-3 px-5 py-3">
                  {log.ok
                    ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    : <AlertCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-900">{log.integrationName}</span>
                      <span className="text-xs text-slate-600">{new Date(log.ts).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{log.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {(showAdd || editTarget) && (
        <IntegrationModal
          integration={editTarget}
          initialType={addType ?? undefined}
          onClose={() => { setShowAdd(false); setAddType(null); setEditTarget(null); }}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

// ── Integration card ──────────────────────────────────────────────────────────
function IntegrationCard({
  integration: i, testing, toggling, deleting, onTest, onToggle, onEdit, onDelete,
}: {
  integration: Integration;
  testing: boolean; toggling: boolean; deleting: boolean;
  onTest: () => void; onToggle: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const st  = STATUS[i.status] ?? STATUS.unknown!;
  const tpl = TEMPLATES[i.type];

  return (
    <div className={`${cardCls} p-5 flex flex-col gap-0 transition-opacity ${!i.enabled ? 'opacity-60' : ''} ${i.status === 'error' ? 'border-red-500/20' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl leading-none">{i.icon ?? '🔌'}</span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-semibold text-slate-900">{i.name}</p>
              <span className={CATEGORY_BADGE[i.category] ?? badge.slate}>{i.category}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${st.dot}`} />
              <span className={`text-xs ${st.text}`}>{st.label}</span>
              {!i.enabled && <span className={badge.slate}>Disabled</span>}
            </div>
          </div>
        </div>
        {tpl?.docsUrl && (
          <a href={tpl.docsUrl} target="_blank" rel="noopener noreferrer"
            className="p-1.5 text-slate-600 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors flex-shrink-0">
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {i.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{i.description}</p>}

      {/* Credential previews */}
      <div className="space-y-1.5 mb-3 flex-1">
        {i.apiKeyMasked && (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <Key className="w-3 h-3 text-slate-600 flex-shrink-0" />
            <span className="text-xs text-slate-500 font-mono truncate">{i.apiKeyMasked}</span>
          </div>
        )}
        {i.apiSecretMasked && (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <Key className="w-3 h-3 text-slate-600 flex-shrink-0" />
            <span className="text-xs text-slate-500 font-mono truncate">{i.apiSecretMasked}</span>
          </div>
        )}
        {i.baseUrl && (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <Globe className="w-3 h-3 text-slate-600 flex-shrink-0" />
            <span className="text-xs text-slate-500 truncate">{i.baseUrl}</span>
          </div>
        )}
        {!i.apiKeyMasked && !i.apiSecretMasked && !i.baseUrl && (
          <div className="flex items-center gap-2 text-xs text-slate-600 italic py-1">
            <Plug className="w-3 h-3" /> No credentials configured
          </div>
        )}
      </div>

      {/* Last test result */}
      {i.lastTestResult && (
        <div className={`text-xs px-3 py-2 rounded-lg mb-3 flex items-start gap-2 ${
          i.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' :
          i.status === 'error'  ? 'bg-red-500/10 text-red-400' :
          'bg-slate-500/10 text-slate-400'
        }`}>
          <Zap className="w-3 h-3 mt-0.5 flex-shrink-0" />
          <span className="truncate">{i.lastTestResult}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-slate-200">
        <button onClick={onTest} disabled={testing}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors disabled:opacity-50">
          <RefreshCw className={`w-3 h-3 ${testing ? 'animate-spin' : ''}`} />
          Test
        </button>
        <button onClick={onEdit}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition-colors">
          <Pencil className="w-3 h-3" />
          Edit
        </button>
        <div className="flex-1" />
        <button onClick={onToggle} disabled={toggling}
          title={i.enabled ? 'Disable' : 'Enable'}
          className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50">
          {i.enabled
            ? <ToggleRight className="w-5 h-5 text-emerald-400" />
            : <ToggleLeft className="w-5 h-5 text-slate-600" />}
        </button>
        <button onClick={onDelete} disabled={deleting}
          title="Delete"
          className="p-1.5 text-red-400/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {i.lastTestedAt && (
        <p className="text-[10px] text-slate-600 mt-2 flex items-center gap-1">
          <Clock className="w-2.5 h-2.5" />
          Last tested {fmt(i.lastTestedAt)}
        </p>
      )}
    </div>
  );
}

// ── Add / Edit modal ──────────────────────────────────────────────────────────
function IntegrationModal({
  integration, initialType, onClose, onSaved,
}: {
  integration: Integration | null;
  initialType?: string;
  onClose: () => void;
  onSaved: (integration: Integration, isNew: boolean) => void;
}) {
  const isEdit = !!integration;
  const defaultType = integration?.type ?? initialType ?? 'travelpayouts';
  const defaultTpl  = TEMPLATES[defaultType] ?? TEMPLATES['custom']!;

  const [type, setType]       = useState(defaultType);
  const [name, setName]       = useState(integration?.name       ?? defaultTpl.name);
  const [desc, setDesc]       = useState(integration?.description ?? defaultTpl.description);
  const [icon, setIcon]       = useState(integration?.icon       ?? defaultTpl.icon);
  const [category, setCategory] = useState(integration?.category ?? defaultTpl.category);
  const [apiKey, setApiKey]   = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [baseUrl, setBaseUrl] = useState(integration?.baseUrl ?? '');
  const [showKey, setShowKey]     = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [err, setErr]         = useState<string | null>(null);

  const tpl = TEMPLATES[type] ?? TEMPLATES['custom']!;

  function handleTypeChange(newType: string) {
    const t = TEMPLATES[newType] ?? TEMPLATES['custom']!;
    setType(newType);
    if (!isEdit) {
      setName(t.name);
      setDesc(t.description);
      setIcon(t.icon);
      setCategory(t.category);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setErr('Name is required'); return; }
    setSaving(true); setErr(null);
    try {
      const body: Record<string, unknown> = {
        name: name.trim(), type, category: category.trim(),
        description: desc.trim(), icon: icon.trim() || '🔌',
        baseUrl: baseUrl.trim() || null,
      };
      if (apiKey.trim())    body['apiKey']    = apiKey.trim();
      if (apiSecret.trim()) body['apiSecret'] = apiSecret.trim();

      const url    = isEdit ? `/api/admin/integrations/${integration!.id}` : '/api/admin/integrations';
      const method = isEdit ? 'PUT' : 'POST';
      const result = await apiFetch<Integration>(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      onSaved(result, !isEdit);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to save');
    }
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className={`${cardCls} w-full max-w-md max-h-[92vh] overflow-y-auto`}>
        {/* Modal header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">
            {isEdit ? `Edit — ${integration!.name}` : 'Add Integration'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-500 hover:text-slate-900 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Type */}
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1.5 block">Service Type</label>
            <select value={type} onChange={e => handleTypeChange(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500/40 w-full">
              {Object.entries(TEMPLATES).map(([k, t]) => (
                <option key={k} value={k}>{t.icon} {t.name}</option>
              ))}
            </select>
          </div>

          {/* Icon + Name */}
          <div className="flex gap-2">
            <div className="w-16">
              <label className="text-xs text-slate-500 font-medium mb-1.5 block">Icon</label>
              <input value={icon} onChange={e => setIcon(e.target.value)} maxLength={4}
                className={inputCls + ' text-center text-lg px-1'} />
            </div>
            <div className="flex-1">
              <label className="text-xs text-slate-500 font-medium mb-1.5 block">Name *</label>
              <input value={name} onChange={e => setName(e.target.value)} required
                className={inputCls} placeholder="Integration name" />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-slate-500 font-medium mb-1.5 block">Description</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2}
              className={inputCls + ' resize-none'} placeholder="What this integration does…" />
          </div>

          {/* API Key */}
          {tpl.showApiKey && (
            <div>
              <label className="text-xs text-slate-500 font-medium mb-1.5 block">
                {tpl.apiKeyLabel || 'API Key'}
                {isEdit && <span className="text-slate-600 ml-1">— leave blank to keep current</span>}
              </label>
              <div className="relative">
                <Key className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600 pointer-events-none" />
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder={isEdit ? (integration!.apiKeyMasked ?? 'Enter new key…') : 'Paste key here…'}
                  className={inputCls + ' ps-9 pe-9 font-mono text-xs'}
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowKey(v => !v)}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors">
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          {/* API Secret */}
          {tpl.showApiSecret && (
            <div>
              <label className="text-xs text-slate-500 font-medium mb-1.5 block">
                {tpl.apiSecretLabel || 'API Secret'}
                {isEdit && <span className="text-slate-600 ml-1">— leave blank to keep current</span>}
              </label>
              <div className="relative">
                <Key className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600 pointer-events-none" />
                <input
                  type={showSecret ? 'text' : 'password'}
                  value={apiSecret}
                  onChange={e => setApiSecret(e.target.value)}
                  placeholder={isEdit ? (integration!.apiSecretMasked ?? 'Enter new secret…') : 'Paste secret here…'}
                  className={inputCls + ' ps-9 pe-9 font-mono text-xs'}
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowSecret(v => !v)}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors">
                  {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          {/* Base URL */}
          {tpl.showBaseUrl && (
            <div>
              <label className="text-xs text-slate-500 font-medium mb-1.5 block">
                {tpl.baseUrlLabel || 'Base URL'}
              </label>
              <div className="relative">
                <Globe className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600 pointer-events-none" />
                <input value={baseUrl} onChange={e => setBaseUrl(e.target.value)}
                  className={inputCls + ' ps-9'}
                  placeholder={type === 'google_analytics' ? 'G-XXXXXXXXXX' : 'https://…'} />
              </div>
            </div>
          )}

          {err && (
            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {err}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className={btnGhost}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary + ' flex-1 justify-center'}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Integration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
