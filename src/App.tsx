import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  ClipboardCheck,
  FileSignature,
  FileText,
  HardDriveDownload,
  HelpCircle,
  Home,
  Inbox,
  Lock,
  Menu,
  Moon,
  QrCode,
  ScrollText,
  Settings,
  Sun,
  Users,
  UserCog,
  WifiOff,
} from 'lucide-react';
import {
  AuditLogEntry,
  BreachIncident,
  ConsentRecord,
  ConsentTemplate,
  HospitalSettings,
  Language,
  Patient,
  RightsRequest,
  UserRecord,
} from './types';
import { useDict } from './i18n/dictionary';
import { ActiveSession, repo } from './services/repository';
import { getPermissions } from './services/permissions';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { BrandLogo, LanguageSwitcher, PWAInstallButton } from './components/CommonUI';
import { OnboardingView } from './components/OnboardingView';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { PatientsView } from './components/PatientsView';
import { OtChecklistView } from './components/OtChecklistView';
import { ConsentWizard } from './components/ConsentWizard';
import { ConsentsView } from './components/ConsentsView';
import { VerifyDocumentView } from './components/VerifyDocumentView';
import { RequestsView } from './components/RequestsView';
import { ReportsView } from './components/ReportsView';
import { AuditTrailView } from './components/AuditTrailView';
import { TemplatesAdminView } from './components/TemplatesAdminView';
import { UsersAdminView } from './components/UsersAdminView';
import { SettingsView } from './components/SettingsView';
import { BackupRestoreView } from './components/BackupRestoreView';
import { HelpView } from './components/HelpView';

type Tab =
  | 'home'
  | 'patients'
  | 'consents'
  | 'requests'
  | 'more'
  | 'ot'
  | 'wizard'
  | 'verify'
  | 'reports'
  | 'audit'
  | 'templates'
  | 'users'
  | 'settings'
  | 'backup'
  | 'help';

const PREFS_KEY = 'hlg_ui_prefs_v1';
const AUTO_LOCK_MS = 5 * 60 * 1000; // 5 minutes inactivity auto-logout

function loadPrefs(): { language: Language; darkMode: boolean; textSize: 'normal' | 'large' | 'xlarge' } {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        language: ['en', 'gu', 'hi'].includes(p.language) ? p.language : 'en',
        darkMode: !!p.darkMode,
        textSize: ['normal', 'large', 'xlarge'].includes(p.textSize) ? p.textSize : 'normal',
      };
    }
  } catch {
    // ignore
  }
  return { language: 'en', darkMode: false, textSize: 'normal' };
}

export default function App() {
  const initialPrefs = loadPrefs();
  const [booting, setBooting] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [settings, setSettings] = useState<HospitalSettings | null>(null);
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [lockedNotice, setLockedNotice] = useState(false);

  const [language, setLanguage] = useState<Language>(initialPrefs.language);
  const [darkMode, setDarkMode] = useState(initialPrefs.darkMode);
  const [textSize, setTextSize] = useState<'normal' | 'large' | 'xlarge'>(initialPrefs.textSize);

  const [tab, setTab] = useState<Tab>('home');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [templates, setTemplates] = useState<ConsentTemplate[]>([]);
  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [rightsRequests, setRightsRequests] = useState<RightsRequest[]>([]);
  const [breaches, setBreaches] = useState<BreachIncident[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);

  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedConsentId, setSelectedConsentId] = useState<string | null>(null);
  const [wizardCtx, setWizardCtx] = useState<{ patientId?: string; templateId?: string }>({});
  const [openCreatePatient, setOpenCreatePatient] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isOnline = useOnlineStatus();
  const d = useDict(language);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Sync theme, font scale, and html lang
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkMode);
    root.lang = language;
    const scale = textSize === 'xlarge' ? '1.18' : textSize === 'large' ? '1.08' : '1';
    root.style.setProperty('--app-font-scale', scale);
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ language, darkMode, textSize }));
    } catch {
      // ignore
    }
  }, [language, darkMode, textSize]);

  // Boot sequence
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const init = await repo.isInitialized();
        const s = await repo.getSettings();
        if (!mounted) return;
        setSettings(s);
        setInitialized(init);
        if (!init) {
          setLanguage(s.defaultLanguage || 'en');
        }
      } finally {
        if (mounted) {
          setTimeout(() => setBooting(false), 350);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const refreshAllData = useCallback(async () => {
    if (!repo.getSession()) return;
    const [p, t, c, r, b, a, u, s] = await Promise.all([
      repo.getPatients(),
      repo.getTemplates(),
      repo.getConsents(),
      repo.getRightsRequests(),
      repo.getBreaches(),
      repo.getAuditLogs(),
      repo.getUsersPublic(),
      repo.getSettings(),
    ]);
    setPatients(p);
    setTemplates(t);
    setConsents(c);
    setRightsRequests(r);
    setBreaches(b);
    setAuditLogs(a);
    setUsers(u);
    setSettings(s);
  }, []);

  const handleLockLogout = useCallback(
    async (dueToTimeout = false) => {
      await repo.logout();
      setSession(null);
      setPatients([]);
      setConsents([]);
      setRightsRequests([]);
      setBreaches([]);
      setAuditLogs([]);
      setLockedNotice(dueToTimeout);
      setTab('home');
    },
    []
  );

  // 5-minute inactivity auto-logout
  useEffect(() => {
    if (!session) return;
    const resetTimer = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        handleLockLogout(true);
      }, AUTO_LOCK_MS);
    };
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [session, handleLockLogout]);

  const startConsent = (patientId?: string, templateId?: string) => {
    setWizardCtx({ patientId, templateId });
    setTab('wizard');
  };

  if (booting || !settings) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <BrandLogo src="/hospital-logo.jpg" className="h-24 w-auto mb-5" />
        <h1 className="text-xl font-bold text-hlg-blue">{d.hospitalName}</h1>
        <p className="text-sm font-semibold text-hlg-red mt-1">{d.tagline}</p>
        <p className="text-xs text-slate-500 mt-4">{d.common.loading}</p>
      </div>
    );
  }

  if (!initialized) {
    return (
      <OnboardingView
        initialSettings={settings}
        language={language}
        onLanguageChange={setLanguage}
        onComplete={async (sess, updatedSettings) => {
          setSettings(updatedSettings);
          setSession(sess);
          setInitialized(true);
          await refreshAllData();
        }}
      />
    );
  }

  if (!session) {
    return (
      <LoginView
        settings={settings}
        language={language}
        onLanguageChange={setLanguage}
        lockedNotice={lockedNotice}
        onLoginSuccess={async (sess) => {
          setLockedNotice(false);
          setSession(sess);
          await refreshAllData();
        }}
      />
    );
  }

  const perms = getPermissions(session.user.role);
  const bottomActive: Tab =
    tab === 'home' || tab === 'patients' || tab === 'consents' || tab === 'requests' ? tab : 'more';

  const moreItems: Array<{
    key: Tab;
    label: string;
    icon: React.FC<{ className?: string }>;
    visible: boolean;
  }> = [
    { key: 'ot', label: d.more.otList, icon: ClipboardCheck, visible: true },
    { key: 'verify', label: d.more.verifyDoc, icon: QrCode, visible: true },
    { key: 'reports', label: d.more.reports, icon: BarChart3, visible: perms.canViewReports || session.user.role === 'admin' },
    { key: 'audit', label: d.more.auditTrail, icon: ScrollText, visible: perms.canViewAuditLog },
    { key: 'templates', label: d.more.templates, icon: FileText, visible: perms.canManageTemplates },
    { key: 'users', label: d.more.users, icon: UserCog, visible: perms.canManageUsers },
    { key: 'settings', label: d.more.settings, icon: Settings, visible: perms.canManageSettings },
    { key: 'backup', label: d.more.backupRestore, icon: HardDriveDownload, visible: perms.canCreateBackup || perms.canManageUsers },
    { key: 'help', label: d.more.help, icon: HelpCircle, visible: true },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="flex items-center gap-2.5 min-w-0 shrink"
          >
            <BrandLogo src={settings.logoDataUrl} className="h-9 w-auto shrink-0" />
            <span className="hidden sm:inline text-sm font-bold text-hlg-blue dark:text-blue-300 truncate">
              {settings.hospitalName}
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold">
            {([
              ['home', d.nav.home],
              ['patients', d.nav.patients],
              ['consents', d.nav.consents],
              ['requests', d.nav.requests],
              ['ot', d.more.otList],
              ['more', d.nav.more],
            ] as Array<[Tab, string]>).map(([tKey, label]) => (
              <button
                key={tKey}
                type="button"
                onClick={() => setTab(tKey)}
                className={`min-h-[38px] rounded-lg px-3 transition-colors whitespace-nowrap ${
                  tab === tKey
                    ? 'bg-hlg-blue-light dark:bg-blue-950/50 text-hlg-blue dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                <WifiOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{d.common.offline}</span>
              </span>
            )}
            <PWAInstallButton lang={language} className="hidden md:inline-flex" />
            <LanguageSwitcher value={language} onChange={setLanguage} compact />
            <button
              type="button"
              onClick={() => handleLockLogout(false)}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={d.common.lockNow}
              title={d.common.logout}
            >
              <Lock className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10">
        {tab === 'home' && (
          <DashboardView
            user={session.user}
            settings={settings}
            language={language}
            patients={patients}
            consents={consents}
            templates={templates}
            rightsRequests={rightsRequests}
            onNewPatient={() => {
              setOpenCreatePatient(true);
              setTab('patients');
            }}
            onStartConsent={startConsent}
            onOpenOtList={() => setTab('ot')}
            onOpenVerify={() => setTab('verify')}
            onOpenBackup={() => setTab('backup')}
            onSelectPatient={(id) => {
              setSelectedPatientId(id);
              setTab('patients');
            }}
            onOpenConsentDetail={(id) => {
              setSelectedConsentId(id);
              setTab('consents');
            }}
            onOpenRequests={() => setTab('requests')}
          />
        )}

        {tab === 'patients' && (
          <PatientsView
            user={session.user}
            settings={settings}
            language={language}
            patients={patients}
            consents={consents}
            templates={templates}
            selectedPatientId={selectedPatientId}
            onSelectPatient={setSelectedPatientId}
            onPatientsChanged={refreshAllData}
            onConsentsChanged={refreshAllData}
            onStartConsent={startConsent}
            onOpenConsentDetail={(id) => {
              setSelectedConsentId(id);
              setTab('consents');
            }}
            openCreateInitially={openCreatePatient}
            onClearCreateFlag={() => setOpenCreatePatient(false)}
            onNotify={showToast}
          />
        )}

        {tab === 'ot' && (
          <OtChecklistView
            user={session.user}
            language={language}
            patients={patients}
            consents={consents}
            templates={templates}
            onStartConsent={startConsent}
            onSelectPatient={(id) => {
              setSelectedPatientId(id);
              setTab('patients');
            }}
          />
        )}

        {tab === 'consents' && (
          <ConsentsView
            user={session.user}
            settings={settings}
            language={language}
            consents={consents}
            patients={patients}
            selectedConsentId={selectedConsentId}
            onSelectConsent={setSelectedConsentId}
            onStartConsent={startConsent}
            onOpenOtList={() => setTab('ot')}
            onConsentsChanged={refreshAllData}
            onNotify={showToast}
          />
        )}

        {tab === 'wizard' && (
          <ConsentWizard
            user={session.user}
            settings={settings}
            appLanguage={language}
            patients={patients}
            templates={templates}
            initialPatientId={wizardCtx.patientId}
            initialTemplateId={wizardCtx.templateId}
            onCancel={() => setTab('consents')}
            onSaved={async () => {
              await refreshAllData();
              showToast(d.wizard.consentSaved);
            }}
          />
        )}

        {tab === 'requests' && (
          <RequestsView
            user={session.user}
            language={language}
            rightsRequests={rightsRequests}
            breaches={breaches}
            consents={consents}
            onRefresh={refreshAllData}
            onNotify={showToast}
          />
        )}

        {tab === 'verify' && <VerifyDocumentView language={language} />}

        {tab === 'reports' && (
          <ReportsView
            settings={settings}
            language={language}
            patients={patients}
            consents={consents}
            rightsRequests={rightsRequests}
            breaches={breaches}
            auditLogs={auditLogs}
          />
        )}

        {tab === 'audit' && <AuditTrailView language={language} logs={auditLogs} />}

        {tab === 'templates' && (
          <TemplatesAdminView
            language={language}
            templates={templates}
            onChanged={refreshAllData}
            onNotify={showToast}
          />
        )}

        {tab === 'users' && (
          <UsersAdminView
            language={language}
            users={users}
            onChanged={refreshAllData}
            onNotify={showToast}
          />
        )}

        {tab === 'settings' && (
          <SettingsView
            settings={settings}
            language={language}
            onSaved={(s) => setSettings(s)}
            onRefresh={refreshAllData}
            onNotify={showToast}
          />
        )}

        {tab === 'backup' && (
          <BackupRestoreView
            user={session.user}
            settings={settings}
            language={language}
            onRestored={refreshAllData}
            onSettingsUpdated={setSettings}
            onNotify={showToast}
          />
        )}

        {tab === 'help' && <HelpView language={language} />}

        {tab === 'more' && (
          <div className="space-y-5 max-w-3xl animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.more.title}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {session.user.fullName} · {d.roles[session.user.role]}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
              {moreItems
                .filter((i) => i.visible)
                .map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className="w-full min-h-[56px] px-5 py-3 flex items-center gap-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <Icon className="h-5 w-5 text-hlg-blue dark:text-blue-300 shrink-0" />
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.label}</span>
                    </button>
                  );
                })}
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{d.more.appearance}</h2>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-slate-700 dark:text-slate-300">
                  {darkMode ? d.more.darkMode : d.more.lightMode}
                </span>
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 text-xs font-semibold"
                >
                  {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-hlg-blue" />}
                  {darkMode ? d.more.lightMode : d.more.darkMode}
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-slate-700 dark:text-slate-300">{d.more.textSize}</span>
                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800">
                  {(['normal', 'large', 'xlarge'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setTextSize(sz)}
                      className={`min-h-[36px] rounded-md px-3 text-xs font-semibold ${
                        textSize === sz ? 'bg-hlg-blue text-white' : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {sz === 'normal' ? d.more.textNormal : sz === 'large' ? d.more.textLarge : d.more.textXLarge}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <PWAInstallButton lang={language} />
                <button
                  type="button"
                  onClick={() => handleLockLogout(false)}
                  className="min-h-[42px] rounded-xl bg-hlg-red px-4 text-xs font-semibold text-white hover:bg-hlg-red-dark"
                >
                  {d.common.logout}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md pb-safe"
        aria-label="Primary"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {([
            { key: 'home', label: d.nav.home, icon: Home },
            { key: 'patients', label: d.nav.patients, icon: Users },
            { key: 'consents', label: d.nav.consents, icon: FileSignature },
            { key: 'requests', label: d.nav.requests, icon: Inbox },
            { key: 'more', label: d.nav.more, icon: Menu },
          ] as Array<{ key: Tab; label: string; icon: React.FC<{ className?: string }> }>).map((item) => {
            const Icon = item.icon;
            const active = bottomActive === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex flex-col items-center justify-center min-h-[48px] transition-colors ${
                  active ? 'text-hlg-blue dark:text-blue-300' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-semibold mt-0.5 truncate max-w-[68px]">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-hlg-blue text-white px-4 py-2.5 text-xs font-semibold shadow-lg whitespace-nowrap animate-fade-in">
          {toast}
        </div>
      )}
    </div>
  );
}
