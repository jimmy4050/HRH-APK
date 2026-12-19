import React from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  HardDriveDownload,
  QrCode,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import {
  ConsentRecord,
  ConsentTemplate,
  HospitalSettings,
  Language,
  Patient,
  RightsRequest,
  UserRecord,
} from '../types';
import { useDict } from '../i18n/dictionary';
import { daysSince, formatDateTime, hoursUntil, isToday, tLoc } from '../services/utils';
import { getPermissions } from '../services/permissions';
import { StatusLabel } from './CommonUI';

interface DashboardViewProps {
  user: UserRecord;
  settings: HospitalSettings;
  language: Language;
  patients: Patient[];
  consents: ConsentRecord[];
  templates: ConsentTemplate[];
  rightsRequests: RightsRequest[];
  onNewPatient: () => void;
  onStartConsent: (patientId?: string, templateId?: string) => void;
  onOpenOtList: () => void;
  onOpenVerify: () => void;
  onOpenBackup: () => void;
  onSelectPatient: (patientId: string) => void;
  onOpenConsentDetail: (consentId: string) => void;
  onOpenRequests: () => void;
}

const OT_KEYS: Array<'surgical' | 'anaesthesia' | 'blood' | 'high_risk' | 'site_marking'> = [
  'surgical',
  'anaesthesia',
  'blood',
  'high_risk',
  'site_marking',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  settings,
  language,
  patients,
  consents,
  templates,
  rightsRequests,
  onNewPatient,
  onStartConsent,
  onOpenOtList,
  onOpenVerify,
  onOpenBackup,
  onSelectPatient,
  onOpenConsentDetail,
  onOpenRequests,
}) => {
  const d = useDict(language);
  const perms = getPermissions(user.role);

  const todayPending = consents.filter(
    (c) => (c.status === 'pending' || c.status === 'emergency_pending') && isToday(c.createdAt)
  ).length;
  const todaySigned = consents.filter((c) => c.status === 'signed' && isToday(c.signedAt)).length;
  const todayWithdrawn = consents.filter((c) => c.status === 'withdrawn' && isToday(c.withdrawnAt)).length;
  const openRights = rightsRequests.filter((r) => r.status === 'open' || r.status === 'in_progress').length;
  const overdueRights = rightsRequests.filter(
    (r) => (r.status === 'open' || r.status === 'in_progress') && new Date(r.dueDate) < new Date()
  ).length;
  const emergencyPending = consents.filter((c) => c.status === 'emergency_pending');
  const dueForReview = consents.filter(
    (c) => c.reviewDueAt && new Date(c.reviewDueAt) <= new Date()
  );

  // OT missing consents sorted by OT date
  const otTplByKey = new Map<string, ConsentTemplate>();
  templates.forEach((t) => {
    if (t.isOtChecklistItem) otTplByKey.set(t.isOtChecklistItem, t);
  });
  const otMissingCases = patients
    .filter((p) => p.patientType === 'OT')
    .map((p) => {
      const signedTplIds = new Set(
        consents
          .filter((c) => c.patientId === p.id && c.status === 'signed')
          .map((c) => c.templateId)
      );
      const missing = OT_KEYS.filter((k) => {
        const tpl = otTplByKey.get(k);
        return tpl && !signedTplIds.has(tpl.id);
      });
      return { patient: p, missing, hrs: hoursUntil(p.otDate) };
    })
    .filter((x) => x.missing.length > 0)
    .sort((a, b) => a.hrs - b.hrs);

  const needsBackupReminder = !settings.lastBackupAt || daysSince(settings.lastBackupAt) >= 7;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {d.dashboard.welcome}, {user.fullName.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {d.roles[user.role]} · {user.department} · {d.common.demoNote}
          </p>
        </div>
      </div>

      {needsBackupReminder && (perms.canCreateBackup || user.role === 'admin') && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-3.5">
          <div className="flex items-start gap-3">
            <HardDriveDownload className="h-5 w-5 text-amber-700 dark:text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">{d.dashboard.backupReminderTitle}</p>
              <p className="text-xs text-amber-800 dark:text-amber-300">{d.dashboard.backupReminderBody}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenBackup}
            className="min-h-[40px] rounded-xl bg-amber-700 hover:bg-amber-800 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap"
          >
            {d.dashboard.backupNow}
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{d.dashboard.todaySigned}</div>
          <div className="mt-1.5 text-3xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {todaySigned}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{d.dashboard.todayPending}</div>
          <div className="mt-1.5 text-3xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
            {todayPending}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{d.dashboard.todayWithdrawn}</div>
          <div className="mt-1.5 text-3xl font-bold tabular-nums text-hlg-red dark:text-red-400">
            {todayWithdrawn}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenRequests}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-hlg-blue transition-colors"
        >
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{d.dashboard.openRequests}</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-hlg-blue dark:text-blue-300">{openRights}</span>
            {overdueRights > 0 && (
              <span className="text-xs font-semibold text-hlg-red dark:text-red-400">
                {overdueRights} {d.common.overdue}
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {perms.canRegisterPatients && (
          <button
            type="button"
            onClick={onNewPatient}
            className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-left hover:border-hlg-blue transition-colors"
          >
            <UserPlus className="h-5 w-5 text-hlg-blue dark:text-blue-300 shrink-0" />
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{d.dashboard.newPatient}</span>
          </button>
        )}
        {(perms.canCaptureOpIpConsent || perms.canCaptureOtConsent) && (
          <button
            type="button"
            onClick={() => onStartConsent()}
            className="flex min-h-[56px] items-center gap-3 rounded-2xl bg-hlg-blue px-4 py-3 text-left text-white hover:bg-hlg-blue-dark transition-colors"
          >
            <FilePlus2 className="h-5 w-5 shrink-0" />
            <span className="text-sm font-semibold">{d.dashboard.captureConsent}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenOtList}
          className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-left hover:border-hlg-blue transition-colors"
        >
          <ClipboardCheck className="h-5 w-5 text-hlg-blue dark:text-blue-300 shrink-0" />
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{d.dashboard.otChecklist}</span>
        </button>
        <button
          type="button"
          onClick={onOpenVerify}
          className="flex min-h-[56px] items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-left hover:border-hlg-blue transition-colors"
        >
          <QrCode className="h-5 w-5 text-hlg-blue dark:text-blue-300 shrink-0" />
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{d.dashboard.verifyDocument}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* OT Missing Consents */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-hlg-red" />
              {d.dashboard.otMissingAlerts}
            </h2>
            <button
              type="button"
              onClick={onOpenOtList}
              className="text-xs font-semibold text-hlg-blue dark:text-blue-300 hover:underline whitespace-nowrap"
            >
              {d.ot.title}
            </button>
          </div>
          {otMissingCases.length === 0 ? (
            <div className="p-6 text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {d.dashboard.allOtReady}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {otMissingCases.map(({ patient, missing, hrs }) => {
                const urgent = hrs <= 24;
                const firstMissingTpl = otTplByKey.get(missing[0]);
                return (
                  <div
                    key={patient.id}
                    className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
                      urgent ? 'bg-red-50/70 dark:bg-red-950/25' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onSelectPatient(patient.id)}
                        className="text-sm font-bold text-slate-900 dark:text-slate-100 hover:text-hlg-blue text-left"
                      >
                        {patient.name}
                      </button>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                        {patient.uhid} · {patient.plannedProcedure || patient.department} ·{' '}
                        {formatDateTime(patient.otDate, language)}
                      </div>
                      <div className="mt-1 text-xs">
                        {urgent && (
                          <span className="font-bold text-hlg-red dark:text-red-400 mr-2">
                            {d.dashboard.within24Hours} ({hrs <= 0 ? d.ot.overdueOt : `${Math.round(hrs)}${d.ot.hoursLeft}`}) ·
                          </span>
                        )}
                        <span className="text-slate-700 dark:text-slate-300">
                          {d.ot.incomplete}: {missing.map((k) => d.ot[k]).join(', ')}
                        </span>
                      </div>
                    </div>
                    {(perms.canCaptureOtConsent || perms.canCaptureOpIpConsent) && firstMissingTpl && (
                      <button
                        type="button"
                        onClick={() => onStartConsent(patient.id, firstMissingTpl.id)}
                        className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap ${
                          urgent ? 'bg-hlg-red hover:bg-hlg-red-dark' : 'bg-hlg-blue hover:bg-hlg-blue-dark'
                        }`}
                      >
                        {d.ot.captureMissing}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Emergency & Retention Alerts */}
        <section className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-hlg-red" />
                {d.dashboard.emergencyDeferred} ({emergencyPending.length})
              </h2>
            </div>
            {emergencyPending.length === 0 ? (
              <div className="p-4 text-sm text-slate-500 dark:text-slate-400">{d.dashboard.noEmergencyPending}</div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {emergencyPending.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onOpenConsentDetail(c.id)}
                    className="w-full px-5 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{c.patientName}</div>
                    <div className="text-xs text-hlg-red dark:text-red-400 mt-0.5">
                      {c.patientUhid} · {c.emergencyDetails?.reason || d.status.emergency_pending}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-hlg-blue dark:text-blue-300" />
                {d.dashboard.dueForReview} ({dueForReview.length})
              </h2>
            </div>
            {dueForReview.length === 0 ? (
              <div className="p-4 text-sm text-slate-500 dark:text-slate-400">{d.dashboard.noDueForReview}</div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {dueForReview.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={onOpenRequests}
                    className="w-full px-5 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {c.templateCode} · {c.patientName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {c.verificationId} · {formatDateTime(c.reviewDueAt, language)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Recent Consents */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{d.dashboard.recentConsents}</h2>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {consents.slice(0, 6).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onOpenConsentDetail(c.id)}
              className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {tLoc(c.templateTitleSnapshot, language)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {c.patientName} · {c.patientUhid} · {c.verificationId} · {c.language.toUpperCase()}
                </div>
              </div>
              <StatusLabel status={c.status} lang={language} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
