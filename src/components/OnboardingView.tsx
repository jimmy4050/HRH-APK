import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { HospitalSettings, Language } from '../types';
import { LANGUAGE_LABELS, useDict } from '../i18n/dictionary';
import { repo, ActiveSession } from '../services/repository';
import { BrandLogo, Field, LanguageSwitcher, btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

interface OnboardingViewProps {
  initialSettings: HospitalSettings;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onComplete: (session: ActiveSession, settings: HospitalSettings) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  initialSettings,
  language,
  onLanguageChange,
  onComplete,
}) => {
  const d = useDict(language);
  const [step, setStep] = useState(1);
  const [hospitalName, setHospitalName] = useState(initialSettings.hospitalName);
  const [address, setAddress] = useState(initialSettings.address);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [email, setEmail] = useState(initialSettings.email);
  const [dpoName, setDpoName] = useState(initialSettings.dpoName);
  const [dpoPhone, setDpoPhone] = useState(initialSettings.dpoPhone);
  const [dpoEmail, setDpoEmail] = useState(initialSettings.dpoEmail);
  const [loadDemoData, setLoadDemoData] = useState(true);
  const [adminFullName, setAdminFullName] = useState('Vikram Patel (Admin)');
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminPin, setAdminPin] = useState('');
  const [adminPinConfirm, setAdminPinConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!adminUsername.trim() || !adminFullName.trim()) {
      setError(d.common.required);
      return;
    }
    if (adminPin.length < 4) {
      setError(d.auth.pinLengthError);
      return;
    }
    if (adminPin !== adminPinConfirm) {
      setError(d.auth.pinMismatch);
      return;
    }
    setSaving(true);
    try {
      const session = await repo.completeOnboarding({
        settings: {
          hospitalName,
          address,
          phone,
          email,
          dpoName,
          dpoPhone,
          dpoEmail,
          defaultLanguage: language,
        },
        adminFullName,
        adminUsername,
        adminPin,
        loadDemoData,
      });
      const updatedSettings = await repo.getSettings();
      onComplete(session, updatedSettings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-6 py-4 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <BrandLogo src={initialSettings.logoDataUrl} className="h-11 w-auto" />
            <div>
              <h1 className="text-base font-bold text-hlg-blue dark:text-blue-300 leading-tight">{d.hospitalName}</h1>
              <p className="text-xs font-medium text-hlg-red">{d.tagline}</p>
            </div>
          </div>
          <LanguageSwitcher value={language} onChange={onLanguageChange} compact />
        </div>

        <div className="px-6 pt-5 pb-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className={step >= 1 ? 'text-hlg-blue dark:text-blue-300' : ''}>1. {d.onboarding.step1Title}</span>
            <span>·</span>
            <span className={step >= 2 ? 'text-hlg-blue dark:text-blue-300' : ''}>2. {d.onboarding.step2Title}</span>
            <span>·</span>
            <span className={step >= 3 ? 'text-hlg-blue dark:text-blue-300' : ''}>3. {d.onboarding.step3Title}</span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">{d.onboarding.title}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{d.onboarding.subtitle}</p>
        </div>

        <form onSubmit={handleFinish} className="p-6 space-y-4">
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Field label={d.settings.hospitalProfile} required>
                  <input className={inputCls} value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} required />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label={d.settings.address} required>
                  <textarea className={`${inputCls} min-h-[72px]`} value={address} onChange={(e) => setAddress(e.target.value)} required />
                </Field>
              </div>
              <Field label={d.settings.phone} required>
                <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </Field>
              <Field label={d.settings.email} required>
                <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </Field>
              <Field label={d.settings.dpoName} required>
                <input className={inputCls} value={dpoName} onChange={(e) => setDpoName(e.target.value)} required />
              </Field>
              <Field label={d.settings.dpoPhone} required>
                <input className={inputCls} value={dpoPhone} onChange={(e) => setDpoPhone(e.target.value)} required />
              </Field>
              <div className="sm:col-span-2">
                <Field label={d.settings.dpoEmail} required>
                  <input className={inputCls} type="email" value={dpoEmail} onChange={(e) => setDpoEmail(e.target.value)} required />
                </Field>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2">{d.onboarding.chooseDefaultLang}</p>
                <div className="grid grid-cols-3 gap-3">
                  {(['en', 'gu', 'hi'] as Language[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => onLanguageChange(l)}
                      className={`min-h-[64px] rounded-xl border p-3 text-center transition-colors ${
                        language === l
                          ? 'border-hlg-blue bg-hlg-blue-light dark:bg-blue-950/50 text-hlg-blue dark:text-blue-200 font-bold'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="text-base">{LANGUAGE_LABELS[l].native}</div>
                      <div className="text-xs opacity-75">{LANGUAGE_LABELS[l].english}</div>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={loadDemoData}
                  onChange={(e) => setLoadDemoData(e.target.checked)}
                  className="mt-1 h-5 w-5 rounded border-slate-300 text-hlg-blue accent-hlg-blue"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {d.onboarding.loadDemoData}
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {d.onboarding.loadDemoHint}
                  </span>
                </span>
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl bg-hlg-blue-light dark:bg-blue-950/40 p-3.5 text-xs text-hlg-blue dark:text-blue-200">
                <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{d.onboarding.createAdminHint}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label={d.users.fullName} required>
                  <input className={inputCls} value={adminFullName} onChange={(e) => setAdminFullName(e.target.value)} required />
                </Field>
                <Field label={d.auth.username} required>
                  <input
                    className={inputCls}
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value.replace(/\s+/g, ''))}
                    required
                  />
                </Field>
                <Field label={d.auth.pin} required>
                  <input
                    className={inputCls}
                    type="password"
                    autoComplete="new-password"
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value)}
                    placeholder="••••"
                    required
                  />
                </Field>
                <Field label={d.backup.confirmPassphrase} required>
                  <input
                    className={inputCls}
                    type="password"
                    autoComplete="new-password"
                    value={adminPinConfirm}
                    onChange={(e) => setAdminPinConfirm(e.target.value)}
                    placeholder="••••"
                    required
                  />
                </Field>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-hlg-red/30 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-sm font-medium text-hlg-red dark:text-red-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
            {step > 1 ? (
              <button type="button" onClick={() => setStep(step - 1)} className={btnSecondaryCls}>
                <ArrowLeft className="h-4 w-4" />
                {d.common.back}
              </button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <button type="button" onClick={() => setStep(step + 1)} className={btnPrimaryCls}>
                {d.common.next}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="submit" disabled={saving} className={btnPrimaryCls}>
                <CheckCircle2 className="h-4 w-4" />
                {saving ? d.common.loading : d.onboarding.finishSetup}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
