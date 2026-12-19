import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudDownload,
  CloudUpload,
  Copy,
  Database,
  Download,
  Eye,
  EyeOff,
  Fingerprint,
  LogIn,
  LogOut,
  Save,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { HospitalSettings, Language } from '../types';
import { DEFAULT_LOGO_PATH } from '../data/seedData';
import { useDict } from '../i18n/dictionary';
import { repo } from '../services/repository';
import {
  getEnvSupabaseConfig,
  getLastBackgroundSyncError,
  resolveSupabaseConfig,
  SupabaseAuthUser,
  testSupabaseConnection,
  validateSupabaseConfig,
} from '../services/supabaseClient';
import { SUPABASE_SCHEMA_SQL } from '../services/supabaseSchemaSql';
import { downloadBlob, formatDateTime, isWebAuthnSupported } from '../services/utils';
import { BrandLogo, Field, btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

interface SettingsViewProps {
  settings: HospitalSettings;
  language: Language;
  onSaved: (settings: HospitalSettings) => void;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  language,
  onSaved,
  onRefresh,
  onNotify,
}) => {
  const d = useDict(language);
  const [form, setForm] = useState<HospitalSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [sbBusy, setSbBusy] = useState(false);
  const [sbStatus, setSbStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [sbUser, setSbUser] = useState<SupabaseAuthUser | null>(null);
  const [sbEmail, setSbEmail] = useState('');
  const [sbPassword, setSbPassword] = useState('');

  const envSb = getEnvSupabaseConfig();
  const hasEnvSb = !!(envSb.url && envSb.anonKey);

  useEffect(() => {
    repo.getSupabaseUser(settings).then(setSbUser).catch(() => setSbUser(null));
    const lastErr = getLastBackgroundSyncError();
    if (lastErr) {
      setSbStatus({ ok: false, message: lastErr });
    }
  }, [settings]);

  const handleSupabaseSignIn = async () => {
    setSbBusy(true);
    setSbStatus(null);
    try {
      const saved = await repo.saveSettings(form, false);
      onSaved(saved);
      const res = await repo.signInSupabase(sbEmail, sbPassword, saved);
      setSbStatus({ ok: res.ok, message: res.message });
      if (res.ok && res.user) {
        setSbUser(res.user);
        setSbPassword('');
        onNotify(res.message);
      }
    } catch (err) {
      setSbStatus({ ok: false, message: err instanceof Error ? err.message : 'Auth sign-in failed' });
    } finally {
      setSbBusy(false);
    }
  };

  const handleSupabaseSignOut = async () => {
    setSbBusy(true);
    setSbStatus(null);
    try {
      await repo.signOutSupabase(form);
      setSbUser(null);
      setSbStatus({ ok: true, message: d.settings.supabaseAuthNotSignedIn });
    } finally {
      setSbBusy(false);
    }
  };

  const handleLogoFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.supabaseUrl || form.supabaseAnonKey) {
      const err = validateSupabaseConfig(
        form.supabaseUrl || envSb.url,
        form.supabaseAnonKey || envSb.anonKey
      );
      if (err) {
        setSbStatus({ ok: false, message: err });
        return;
      }
    }
    const saved = await repo.saveSettings(form);
    onSaved(saved);
    onNotify(d.settings.savedSuccess);
  };

  const handleEnableBio = async () => {
    try {
      await repo.registerBiometricForCurrentUser();
      onNotify(d.auth.biometricSetup + ' ✓');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Biometric setup cancelled');
    }
  };

  const handleTestSupabase = async () => {
    const resolved = resolveSupabaseConfig(form);
    setSbBusy(true);
    setSbStatus(null);
    try {
      const res = await testSupabaseConnection(resolved.url, resolved.anonKey);
      setSbStatus(res);
    } finally {
      setSbBusy(false);
    }
  };

  const handlePushSupabase = async () => {
    setSbBusy(true);
    setSbStatus(null);
    try {
      const saved = await repo.saveSettings(form, false);
      onSaved(saved);
      const res = await repo.syncPushToSupabase(saved);
      setSbStatus({ ok: res.ok, message: res.message });
      if (res.settings) {
        setForm(res.settings);
        onSaved(res.settings);
      }
    } catch (err) {
      setSbStatus({ ok: false, message: err instanceof Error ? err.message : 'Push failed' });
    } finally {
      setSbBusy(false);
    }
  };

  const handlePullSupabase = async () => {
    setSbBusy(true);
    setSbStatus(null);
    try {
      const saved = await repo.saveSettings(form, false);
      onSaved(saved);
      const res = await repo.syncPullFromSupabase(saved);
      setSbStatus({ ok: res.ok, message: res.message });
      if (res.ok) {
        if (res.settings) {
          setForm(res.settings);
          onSaved(res.settings);
        }
        await onRefresh();
      }
    } catch (err) {
      setSbStatus({ ok: false, message: err instanceof Error ? err.message : 'Pull failed' });
    } finally {
      setSbBusy(false);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
      onNotify(d.settings.supabaseSqlCopied);
    } catch {
      downloadBlob(new Blob([SUPABASE_SCHEMA_SQL], { type: 'text/sql' }), 'schema.sql');
    }
  };

  const handleDownloadSql = () => {
    downloadBlob(new Blob([SUPABASE_SCHEMA_SQL], { type: 'text/sql;charset=utf-8' }), 'supabase-hlg-schema.sql');
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-3xl animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.settings.title}</h1>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-sm font-bold text-hlg-blue dark:text-blue-300">{d.settings.logoSection}</h2>
        <div className="flex flex-wrap items-center gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-2">
            <BrandLogo src={form.logoDataUrl} className="h-14 w-auto" />
          </div>
          <div className="flex flex-wrap gap-2">
            <label className={`${btnSecondaryCls} cursor-pointer`}>
              <Upload className="h-4 w-4" />
              {d.settings.uploadLogo}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleLogoFile(f);
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => setForm({ ...form, logoDataUrl: DEFAULT_LOGO_PATH })}
              className={btnSecondaryCls}
            >
              {d.settings.resetLogo}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <h2 className="sm:col-span-2 text-sm font-bold text-hlg-blue dark:text-blue-300">{d.settings.hospitalProfile}</h2>
        <Field label={d.settings.hospitalProfile} required>
          <input className={inputCls} value={form.hospitalName} onChange={(e) => setForm({ ...form, hospitalName: e.target.value })} required />
        </Field>
        <Field label={d.settings.regNumber}>
          <input className={inputCls} value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
        </Field>
        <div className="sm:col-span-2">
          <Field label={d.settings.address} required>
            <textarea className={`${inputCls} min-h-[68px]`} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          </Field>
        </div>
        <Field label={d.settings.phone}>
          <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </Field>
        <Field label={d.settings.email}>
          <input className={inputCls} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label={d.settings.website}>
          <input className={inputCls} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
        </Field>
        <Field label={d.settings.dpbWebsite}>
          <input className={inputCls} value={form.dpbWebsite} onChange={(e) => setForm({ ...form, dpbWebsite: e.target.value })} />
        </Field>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <h2 className="sm:col-span-2 text-sm font-bold text-hlg-blue dark:text-blue-300">{d.settings.dpoSection}</h2>
        <Field label={d.settings.dpoName} required>
          <input className={inputCls} value={form.dpoName} onChange={(e) => setForm({ ...form, dpoName: e.target.value })} required />
        </Field>
        <Field label={d.settings.dpoPhone} required>
          <input className={inputCls} value={form.dpoPhone} onChange={(e) => setForm({ ...form, dpoPhone: e.target.value })} required />
        </Field>
        <div className="sm:col-span-2">
          <Field label={d.settings.dpoEmail} required>
            <input className={inputCls} type="email" value={form.dpoEmail} onChange={(e) => setForm({ ...form, dpoEmail: e.target.value })} required />
          </Field>
        </div>
        <h2 className="sm:col-span-2 text-sm font-bold text-hlg-blue dark:text-blue-300 pt-2">{d.settings.grievanceSection}</h2>
        <Field label={d.settings.grievanceName}>
          <input className={inputCls} value={form.grievanceOfficerName} onChange={(e) => setForm({ ...form, grievanceOfficerName: e.target.value })} />
        </Field>
        <Field label={d.settings.grievancePhone}>
          <input className={inputCls} value={form.grievanceOfficerPhone} onChange={(e) => setForm({ ...form, grievanceOfficerPhone: e.target.value })} />
        </Field>
        <div className="sm:col-span-2">
          <Field label={d.settings.grievanceEmail}>
            <input className={inputCls} type="email" value={form.grievanceOfficerEmail} onChange={(e) => setForm({ ...form, grievanceOfficerEmail: e.target.value })} />
          </Field>
        </div>
      </div>

      {/* Supabase & Vercel Database Settings */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-hlg-blue dark:text-blue-300 flex items-center gap-2">
            <Database className="h-4 w-4" />
            {d.settings.supabaseSection}
          </h2>
          {form.supabaseLastSyncAt && (
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {d.settings.supabaseLastSync}: {formatDateTime(form.supabaseLastSyncAt, language)}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">{d.settings.supabaseHint}</p>

        {hasEnvSb && (
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
            {d.settings.supabaseEnvDetected}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3.5">
          <Field label={d.settings.supabaseUrl}>
            <input
              className={`${inputCls} font-mono text-xs`}
              placeholder={hasEnvSb ? envSb.url : 'https://your-project.supabase.co'}
              value={form.supabaseUrl || ''}
              onChange={(e) => setForm({ ...form, supabaseUrl: e.target.value })}
            />
          </Field>
          <Field label={d.settings.supabaseAnonKey}>
            <div className="relative">
              <input
                className={`${inputCls} font-mono text-xs pr-12`}
                type={showKey ? 'text' : 'password'}
                autoComplete="off"
                placeholder={hasEnvSb ? 'Using VITE_SUPABASE_ANON_KEY from Vercel' : 'eyJhbGciOi... or sb_publishable_...'}
                value={form.supabaseAnonKey || ''}
                onChange={(e) => setForm({ ...form, supabaseAnonKey: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
                aria-label={showKey ? d.common.hide : d.common.reveal}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
        </div>

        <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 cursor-pointer">
          <input
            type="checkbox"
            checked={!!form.supabaseSyncEnabled}
            onChange={(e) => setForm({ ...form, supabaseSyncEnabled: e.target.checked })}
            className="h-5 w-5 accent-hlg-blue"
          />
          {d.settings.supabaseEnableSync}
        </label>

        {/* Supabase Auth Session Controls (required for production RLS policies) */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-hlg-blue dark:text-blue-300" />
              {d.settings.supabaseAuthTitle}
            </h3>
            {sbUser && (
              <button
                type="button"
                disabled={sbBusy}
                onClick={handleSupabaseSignOut}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                {d.settings.supabaseAuthSignOut}
              </button>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">{d.settings.supabaseAuthHint}</p>

          {sbUser ? (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {d.settings.supabaseAuthSignedInAs}: <strong className="font-mono">{sbUser.email}</strong>
                {sbUser.role ? ` (${sbUser.role})` : ''}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label={d.settings.supabaseAuthEmail}>
                <input
                  type="email"
                  autoComplete="email"
                  className={inputCls}
                  placeholder="staff@hospital.org"
                  value={sbEmail}
                  onChange={(e) => setSbEmail(e.target.value)}
                />
              </Field>
              <Field label={d.settings.supabaseAuthPassword}>
                <input
                  type="password"
                  autoComplete="current-password"
                  className={inputCls}
                  placeholder="••••••••"
                  value={sbPassword}
                  onChange={(e) => setSbPassword(e.target.value)}
                />
              </Field>
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={sbBusy || !sbEmail.trim() || !sbPassword}
                  onClick={handleSupabaseSignIn}
                  className={btnSecondaryCls}
                >
                  <LogIn className="h-4 w-4" />
                  {d.settings.supabaseAuthSignIn}
                </button>
                <span className="text-[11px] text-amber-700 dark:text-amber-300">
                  {d.settings.supabaseAuthNotSignedIn}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={sbBusy} onClick={handleTestSupabase} className={btnSecondaryCls}>
            <Database className="h-4 w-4" />
            {d.settings.supabaseTestConnection}
          </button>
          <button type="button" disabled={sbBusy} onClick={handlePushSupabase} className={btnSecondaryCls}>
            <CloudUpload className="h-4 w-4" />
            {d.settings.supabasePush}
          </button>
          <button type="button" disabled={sbBusy} onClick={handlePullSupabase} className={btnSecondaryCls}>
            <CloudDownload className="h-4 w-4" />
            {d.settings.supabasePull}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button type="button" onClick={handleCopySql} className={btnSecondaryCls}>
            <Copy className="h-4 w-4" />
            {d.settings.supabaseCopySql}
          </button>
          <button type="button" onClick={handleDownloadSql} className={btnSecondaryCls}>
            <Download className="h-4 w-4" />
            {d.settings.supabaseDownloadSql}
          </button>
        </div>

        {sbStatus && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium flex items-start gap-2 ${
              sbStatus.ok
                ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                : 'border-hlg-red/40 bg-red-50 dark:bg-red-950/30 text-hlg-red dark:text-red-300'
            }`}
          >
            {sbStatus.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{sbStatus.message}</span>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <Field label={d.settings.syncServerUrl} hint={d.settings.syncServerHint}>
          <input className={inputCls} placeholder="https://hims.hospital.local/api/v1" value={form.syncServerUrl} onChange={(e) => setForm({ ...form, syncServerUrl: e.target.value })} />
        </Field>
        {isWebAuthnSupported() && (
          <button type="button" onClick={handleEnableBio} className={btnSecondaryCls}>
            <Fingerprint className="h-4 w-4" />
            {d.auth.biometricSetup}
          </button>
        )}
      </div>

      <button type="submit" className={btnPrimaryCls}>
        <Save className="h-4 w-4" />
        {d.common.save}
      </button>
    </form>
  );
};
