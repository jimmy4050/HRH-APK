import React, { useEffect, useState } from 'react';
import { Fingerprint, Lock, ShieldCheck } from 'lucide-react';
import { HospitalSettings, Language, UserRecord } from '../types';
import { useDict } from '../i18n/dictionary';
import { ActiveSession, repo } from '../services/repository';
import { resolveSupabaseConfig } from '../services/supabaseClient';
import { isWebAuthnSupported } from '../services/utils';
import { BrandLogo, Field, LanguageSwitcher, PWAInstallButton, btnPrimaryCls, inputCls } from './CommonUI';

interface LoginViewProps {
  settings: HospitalSettings;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onLoginSuccess: (session: ActiveSession) => void;
  lockedNotice?: boolean;
}

export const LoginView: React.FC<LoginViewProps> = ({
  settings,
  language,
  onLanguageChange,
  onLoginSuccess,
  lockedNotice = false,
}) => {
  const d = useDict(language);
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [bioSupported] = useState(isWebAuthnSupported());
  const sbConfigured = resolveSupabaseConfig(settings).source !== 'none';
  const [useCloudAuth, setUseCloudAuth] = useState(false);
  const [sbEmail, setSbEmail] = useState('');
  const [sbPassword, setSbPassword] = useState('');

  useEffect(() => {
    repo.getUsersPublic().then(setUsers).catch(() => {});
  }, []);

  const hasDemoAccounts = users.some((u) => u.id.startsWith('demo_'));
  const bioUser = users.find((u) => u.webAuthnCredentialId && u.active);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await repo.login(username, pin);
      if (sbConfigured && useCloudAuth && sbEmail.trim() && sbPassword) {
        const sbRes = await repo.signInSupabase(sbEmail, sbPassword, settings);
        if (!sbRes.ok) {
          repo.clearSession();
          setError(`Cloud Auth: ${sbRes.message}`);
          setLoading(false);
          return;
        }
        setSbPassword('');
      }
      onLoginSuccess(session);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'INACTIVE_USER') {
        setError(d.auth.inactiveUser);
      } else {
        setError(d.auth.invalidCredentials);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricHint = async () => {
    if (!bioUser || !bioUser.webAuthnCredentialId) return;
    try {
      const rawId = Uint8Array.from(atob(bioUser.webAuthnCredentialId), (c) => c.charCodeAt(0));
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ type: 'public-key', id: rawId }],
          userVerification: 'preferred',
          timeout: 60000,
        },
      });
      if (assertion) {
        setUsername(bioUser.username);
        setError('');
      }
    } catch {
      setError(d.auth.invalidCredentials);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo src={settings.logoDataUrl} className="h-8 w-auto shrink-0" />
          <span className="text-sm font-bold text-hlg-blue dark:text-blue-300 truncate">{d.hospitalName}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton lang={language} />
          <LanguageSwitcher value={language} onChange={onLanguageChange} compact />
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-2xl bg-hlg-blue text-white p-7 flex flex-col justify-between">
            <div>
              <div className="inline-block rounded-xl bg-white p-3 mb-6">
                <BrandLogo src={settings.logoDataUrl} className="h-14 w-auto" />
              </div>
              <h1 className="text-2xl font-bold leading-tight text-balance">
                {d.appName}
              </h1>
              <p className="mt-2 text-sm text-blue-100 leading-relaxed">
                {d.tagline}
              </p>
            </div>
            <div className="mt-8 space-y-2.5 text-xs text-blue-100 border-t border-white/15 pt-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-white" />
                <span>DPDP Act 2023 Compliant Consent Flows</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0 text-white" />
                <span>AES-GCM Local Encryption · 100% Offline</span>
              </div>
              <p className="text-[11px] text-blue-200/90 pt-1">
                {d.auth.autoLockNotice}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{d.auth.loginTitle}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{d.auth.loginSubtitle}</p>

            {lockedNotice && (
              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 px-4 py-2.5 text-sm text-amber-800 dark:text-amber-200">
                {d.auth.sessionLocked}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <Field label={d.auth.username} required>
                <input
                  className={inputCls}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  placeholder="admin"
                  required
                />
              </Field>
              <Field label={d.auth.pin} required>
                <input
                  className={inputCls}
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••"
                  required
                />
              </Field>

              {sbConfigured && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-3">
                  <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useCloudAuth}
                      onChange={(e) => setUseCloudAuth(e.target.checked)}
                      className="h-4 w-4 accent-hlg-blue"
                    />
                    {d.settings.supabaseAuthLoginToggle}
                  </label>
                  {useCloudAuth && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <Field label={d.settings.supabaseAuthEmail} required>
                        <input
                          type="email"
                          autoComplete="email"
                          className={inputCls}
                          placeholder="staff@hospital.org"
                          value={sbEmail}
                          onChange={(e) => setSbEmail(e.target.value)}
                          required={useCloudAuth}
                        />
                      </Field>
                      <Field label={d.settings.supabaseAuthPassword} required>
                        <input
                          type="password"
                          autoComplete="current-password"
                          className={inputCls}
                          placeholder="••••••••"
                          value={sbPassword}
                          onChange={(e) => setSbPassword(e.target.value)}
                          required={useCloudAuth}
                        />
                      </Field>
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-hlg-red/30 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-sm font-medium text-hlg-red dark:text-red-300">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button type="submit" disabled={loading} className={`${btnPrimaryCls} flex-1`}>
                  <Lock className="h-4 w-4" />
                  {loading ? d.common.loading : d.auth.signIn}
                </button>
                {bioSupported && bioUser && (
                  <button
                    type="button"
                    onClick={handleBiometricHint}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Fingerprint className="h-4 w-4" />
                    {d.auth.biometricUnlock}
                  </button>
                )}
              </div>
            </form>

            {hasDemoAccounts && (
              <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-4">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  {d.auth.demoUsersHeading}
                </p>
                <div className="flex flex-wrap gap-2">
                  {users
                    .filter((u) => u.id.startsWith('demo_') && u.active)
                    .map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setUsername(u.username);
                          setPin('1234');
                          setError('');
                        }}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-hlg-blue hover:text-hlg-blue transition-colors"
                      >
                        {u.username} · {d.roles[u.role]}
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
