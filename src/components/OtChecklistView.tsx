import React from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { ConsentRecord, ConsentTemplate, Language, Patient, UserRecord } from '../types';
import { useDict } from '../i18n/dictionary';
import { formatDateTime, hoursUntil } from '../services/utils';
import { getPermissions } from '../services/permissions';

interface OtChecklistViewProps {
  user: UserRecord;
  language: Language;
  patients: Patient[];
  consents: ConsentRecord[];
  templates: ConsentTemplate[];
  onStartConsent: (patientId: string, templateId: string) => void;
  onSelectPatient: (patientId: string) => void;
}

const CHECK_KEYS: Array<'surgical' | 'anaesthesia' | 'blood' | 'high_risk' | 'site_marking'> = [
  'surgical',
  'anaesthesia',
  'blood',
  'high_risk',
  'site_marking',
];

export const OtChecklistView: React.FC<OtChecklistViewProps> = ({
  user,
  language,
  patients,
  consents,
  templates,
  onStartConsent,
  onSelectPatient,
}) => {
  const d = useDict(language);
  const perms = getPermissions(user.role);
  const canCapture = perms.canCaptureOtConsent || perms.canCaptureOpIpConsent;

  const tplMap = new Map<string, ConsentTemplate>();
  templates.forEach((t) => {
    if (t.isOtChecklistItem) tplMap.set(t.isOtChecklistItem, t);
  });

  const otCases = patients
    .filter((p) => p.patientType === 'OT')
    .sort((a, b) => hoursUntil(a.otDate) - hoursUntil(b.otDate));

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.ot.title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{d.ot.subtitle}</p>
      </div>

      {otCases.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
          {d.ot.noOtCases}
        </div>
      ) : (
        <div className="space-y-4">
          {otCases.map((p) => {
            const signedIds = new Set(
              consents
                .filter((c) => c.patientId === p.id && c.status === 'signed')
                .map((c) => c.templateId)
            );
            const completedCount = CHECK_KEYS.filter((k) => {
              const t = tplMap.get(k);
              return t && signedIds.has(t.id);
            }).length;
            const allDone = completedCount === CHECK_KEYS.length;
            const hrs = hoursUntil(p.otDate);
            const urgent = !allDone && hrs <= 24;

            return (
              <div
                key={p.id}
                className={`rounded-2xl border p-5 bg-white dark:bg-slate-900 ${
                  allDone
                    ? 'border-emerald-300 dark:border-emerald-800'
                    : urgent
                    ? 'border-hlg-red/70 bg-red-50/40 dark:bg-red-950/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectPatient(p.id)}
                      className="text-base font-bold text-slate-900 dark:text-slate-100 hover:text-hlg-blue text-left"
                    >
                      {p.name}
                    </button>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                      {p.uhid} · {p.plannedProcedure || 'Surgery'} · {p.treatingDoctor} · {formatDateTime(p.otDate, language)}
                    </div>
                    {(p.isMinor || p.hasIncapacity) && (
                      <div className="text-xs font-semibold text-hlg-red mt-1">{d.patients.guardianRequiredTag}</div>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        allDone
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : urgent
                          ? 'text-hlg-red dark:text-red-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {allDone ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : urgent ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                      {completedCount}/{CHECK_KEYS.length} · {allDone ? d.ot.complete : d.ot.incomplete}
                    </div>
                    {!allDone && p.otDate && (
                      <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        {hrs <= 0 ? d.ot.overdueOt : `${Math.round(hrs)}${d.ot.hoursLeft}`}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {CHECK_KEYS.map((key) => {
                    const tpl = tplMap.get(key);
                    const done = tpl ? signedIds.has(tpl.id) : false;
                    return (
                      <div
                        key={key}
                        className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                          done
                            ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {d.ot[key]}
                          </span>
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <span className="text-[11px] font-semibold text-hlg-red dark:text-red-400">
                              {d.ot.incomplete}
                            </span>
                          )}
                        </div>
                        {!done && tpl && canCapture && (
                          <button
                            type="button"
                            onClick={() => onStartConsent(p.id, tpl.id)}
                            className="min-h-[34px] w-full rounded-lg bg-hlg-blue px-2 py-1 text-[11px] font-semibold text-white hover:bg-hlg-blue-dark"
                          >
                            {d.ot.captureMissing}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
