import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Download,
  FilePlus2,
  Printer,
  Search,
  Share2,
  ShieldCheck,
  Undo2,
} from 'lucide-react';
import {
  ConsentRecord,
  ConsentStatus,
  HospitalSettings,
  Language,
  Patient,
  UserRecord,
} from '../types';
import { useDict } from '../i18n/dictionary';
import { repo } from '../services/repository';
import { getPermissions } from '../services/permissions';
import { generateConsentPdfBlob } from '../services/pdfService';
import { downloadBlob, formatDateTime, safeShareFile, tLoc } from '../services/utils';
import {
  Field,
  Modal,
  StatusLabel,
  btnAccentCls,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
} from './CommonUI';

interface ConsentsViewProps {
  user: UserRecord;
  settings: HospitalSettings;
  language: Language;
  consents: ConsentRecord[];
  patients: Patient[];
  selectedConsentId: string | null;
  onSelectConsent: (id: string | null) => void;
  onStartConsent: (patientId?: string, templateId?: string) => void;
  onOpenOtList: () => void;
  onConsentsChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const ConsentsView: React.FC<ConsentsViewProps> = ({
  user,
  settings,
  language,
  consents,
  patients,
  selectedConsentId,
  onSelectConsent,
  onStartConsent,
  onOpenOtList,
  onConsentsChanged,
  onNotify,
}) => {
  const d = useDict(language);
  const perms = getPermissions(user.role);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ConsentStatus>('ALL');
  const [busyPdf, setBusyPdf] = useState(false);
  const [withdrawTarget, setWithdrawTarget] = useState<{
    consent: ConsentRecord;
    purposeKey: string | 'ALL';
  } | null>(null);
  const [withdrawReason, setWithdrawReason] = useState('');

  const patientsById = useMemo(() => {
    const m: Record<string, Patient> = {};
    patients.forEach((p) => (m[p.id] = p));
    return m;
  }, [patients]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return consents.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.patientName.toLowerCase().includes(q) ||
        c.patientUhid.toLowerCase().includes(q) ||
        c.verificationId.toLowerCase().includes(q) ||
        c.templateCode.toLowerCase().includes(q)
      );
    });
  }, [consents, query, statusFilter]);

  const selected = selectedConsentId ? consents.find((c) => c.id === selectedConsentId) : null;

  const handlePdfAction = async (rec: ConsentRecord, mode: 'download' | 'share' | 'bilingual' | 'print') => {
    setBusyPdf(true);
    try {
      const blob = await generateConsentPdfBlob(
        [rec],
        patientsById,
        settings,
        rec.language,
        mode === 'bilingual'
      );
      const fname = `${rec.verificationId}-${rec.language}${mode === 'bilingual' ? '-en' : ''}.pdf`;
      if (mode === 'share') {
        await safeShareFile(blob, fname, tLoc(rec.templateTitleSnapshot, rec.language));
        await repo.appendAudit('share', 'consent', rec.id, `Shared PDF ${rec.verificationId}`);
      } else if (mode === 'print') {
        const url = URL.createObjectURL(blob);
        const iframe = document.createElement('iframe');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        iframe.src = url;
        iframe.onload = () => {
          iframe.contentWindow?.print();
          setTimeout(() => {
            iframe.remove();
            URL.revokeObjectURL(url);
          }, 5000);
        };
        document.body.appendChild(iframe);
        await repo.appendAudit('print', 'consent', rec.id, `Printed PDF ${rec.verificationId}`);
      } else {
        downloadBlob(blob, fname);
        await repo.appendAudit('print', 'consent', rec.id, `Downloaded PDF ${rec.verificationId}`);
      }
      onNotify(d.consents.downloadPdf + ' ✓');
    } finally {
      setBusyPdf(false);
    }
  };

  const handleConfirmWithdraw = async () => {
    if (!withdrawTarget) return;
    await repo.withdrawConsentPurpose(
      withdrawTarget.consent.id,
      withdrawTarget.purposeKey,
      withdrawReason
    );
    await onConsentsChanged();
    setWithdrawTarget(null);
    setWithdrawReason('');
    onNotify(d.consents.withdrawnSuccess);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.consents.title}</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onOpenOtList} className={btnSecondaryCls}>
            <ClipboardCheck className="h-4 w-4" />
            {d.consents.otList}
          </button>
          {(perms.canCaptureOpIpConsent || perms.canCaptureOtConsent) && (
            <button type="button" onClick={() => onStartConsent()} className={btnPrimaryCls}>
              <FilePlus2 className="h-4 w-4" />
              {d.consents.newConsent}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            className={`${inputCls} pl-10`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={d.patients.searchPlaceholder}
          />
        </div>
        <select
          className={`${inputCls} md:col-span-4`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ConsentStatus)}
        >
          <option value="ALL">{d.common.all} ({d.common.status})</option>
          <option value="signed">{d.status.signed}</option>
          <option value="pending">{d.status.pending}</option>
          <option value="withdrawn">{d.status.withdrawn}</option>
          <option value="emergency_pending">{d.status.emergency_pending}</option>
          <option value="expired">{d.status.expired}</option>
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{d.consents.noConsentsFound}</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectConsent(c.id)}
                className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {c.templateCode} · {tLoc(c.templateTitleSnapshot, language)}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                    {c.patientName} ({c.patientUhid}) · {c.verificationId} · v{c.templateVersion} · {c.language.toUpperCase()}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <StatusLabel status={c.status} lang={language} />
                  <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    {formatDateTime(c.signedAt || c.createdAt, language)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Consent Detail & Withdrawal Modal */}
      {selected && (
        <Modal
          title={`${selected.templateCode} · ${selected.verificationId}`}
          onClose={() => onSelectConsent(null)}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {tLoc(selected.templateTitleSnapshot, language)}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selected.patientName} · {selected.patientUhid} · v{selected.templateVersion} · {selected.language.toUpperCase()}
                </p>
              </div>
              <StatusLabel status={selected.status} lang={language} />
            </div>

            {selected.status === 'withdrawn' && (
              <div className="rounded-xl border border-hlg-red bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs font-semibold text-hlg-red dark:text-red-300">
                {d.consents.withdrawnStamp} · {formatDateTime(selected.withdrawnAt, language)} · {selected.withdrawnReason}
              </div>
            )}

            <div className="space-y-2">
              <h5 className="text-xs font-bold text-slate-600 dark:text-slate-400">{d.wizard.granularHeading}</h5>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                {selected.purposeChoices.map((pc) => (
                  <div key={pc.key} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {d.purposes[pc.key]}
                      </span>
                      <span className="ml-2 text-slate-500">
                        ({pc.essential ? d.common.essential : d.common.optional})
                      </span>
                      {pc.withdrawnAt && (
                        <div className="text-hlg-red mt-0.5">
                          {d.status.withdrawn}: {formatDateTime(pc.withdrawnAt, language)} · {pc.withdrawnReason}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={pc.granted ? 'font-bold text-emerald-700' : 'text-slate-500'}>
                        {pc.withdrawnAt ? d.status.withdrawn : pc.granted ? d.common.yes : d.common.no}
                      </span>
                      {perms.canWithdrawConsent && pc.granted && !pc.withdrawnAt && (
                        <button
                          type="button"
                          onClick={() => setWithdrawTarget({ consent: selected, purposeKey: pc.key })}
                          className="inline-flex items-center gap-1 rounded-lg border border-hlg-red/40 px-2.5 py-1 text-[11px] font-semibold text-hlg-red hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <Undo2 className="h-3 w-3" />
                          {d.consents.withdrawPurpose}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 text-[11px] font-mono break-all text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-1.5 font-sans font-semibold text-hlg-blue dark:text-blue-300 mb-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                {d.consents.tamperVerified}
              </div>
              {selected.sha256Hash}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                disabled={busyPdf}
                onClick={() => handlePdfAction(selected, 'download')}
                className={btnPrimaryCls}
              >
                <Download className="h-4 w-4" />
                {d.consents.downloadPdf}
              </button>
              <button
                type="button"
                disabled={busyPdf}
                onClick={() => handlePdfAction(selected, 'print')}
                className={btnSecondaryCls}
              >
                <Printer className="h-4 w-4" />
                {d.consents.printPdf}
              </button>
              {selected.language !== 'en' && (
                <button
                  type="button"
                  disabled={busyPdf}
                  onClick={() => handlePdfAction(selected, 'bilingual')}
                  className={btnSecondaryCls}
                >
                  <Download className="h-4 w-4" />
                  {d.consents.downloadBilingual}
                </button>
              )}
              <button
                type="button"
                disabled={busyPdf}
                onClick={() => handlePdfAction(selected, 'share')}
                className={btnSecondaryCls}
              >
                <Share2 className="h-4 w-4" />
                {d.consents.sharePdf}
              </button>
              {perms.canWithdrawConsent && selected.status === 'signed' && (
                <button
                  type="button"
                  onClick={() => setWithdrawTarget({ consent: selected, purposeKey: 'ALL' })}
                  className={btnAccentCls}
                >
                  <Undo2 className="h-4 w-4" />
                  {d.consents.withdrawConsent}
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Confirm Withdrawal Modal */}
      {withdrawTarget && (
        <Modal
          title={d.consents.withdrawConsent}
          onClose={() => setWithdrawTarget(null)}
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-700 dark:text-slate-200">{d.consents.withdrawWarning}</p>
            <Field label={d.consents.withdrawReason}>
              <input
                className={inputCls}
                value={withdrawReason}
                onChange={(e) => setWithdrawReason(e.target.value)}
                placeholder="Optional patient reason"
              />
            </Field>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setWithdrawTarget(null)} className={btnSecondaryCls}>
                {d.common.cancel}
              </button>
              <button type="button" onClick={handleConfirmWithdraw} className={btnAccentCls}>
                {d.consents.withdrawConfirm}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
