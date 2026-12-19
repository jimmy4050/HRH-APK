import React, { useState } from 'react';
import { Fingerprint, Save, Upload } from 'lucide-react';
import { HospitalSettings, Language } from '../types';
import { DEFAULT_LOGO_PATH } from '../data/seedData';
import { useDict } from '../i18n/dictionary';
import { repo } from '../services/repository';
import { isWebAuthnSupported } from '../services/utils';
import { BrandLogo, Field, btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

interface SettingsViewProps {
  settings: HospitalSettings;
  language: Language;
  onSaved: (settings: HospitalSettings) => void;
  onNotify: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  language,
  onSaved,
  onNotify,
}) => {
  const d = useDict(language);
  const [form, setForm] = useState<HospitalSettings>(settings);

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
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleLogoFile(f); }} />
            </label>
            <button type="button" onClick={() => setForm({ ...form, logoDataUrl: DEFAULT_LOGO_PATH })} className={btnSecondaryCls}>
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
