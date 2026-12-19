import React, { useMemo, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import {
  AuditLogEntry,
  BreachIncident,
  ConsentRecord,
  HospitalSettings,
  Language,
  Patient,
  RightsRequest,
} from '../types';
import { useDict } from '../i18n/dictionary';
import { escapeCsvCell } from '../services/crypto';
import { generateReportPdfBlob } from '../services/pdfService';
import { repo } from '../services/repository';
import { downloadBlob } from '../services/utils';
import { btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

interface ReportsViewProps {
  settings: HospitalSettings;
  language: Language;
  patients: Patient[];
  consents: ConsentRecord[];
  rightsRequests: RightsRequest[];
  breaches: BreachIncident[];
  auditLogs: AuditLogEntry[];
}

type ReportKey = 'dept' | 'type' | 'staff' | 'withdrawals' | 'rights' | 'breach' | 'audit';

export const ReportsView: React.FC<ReportsViewProps> = ({
  settings,
  language,
  patients,
  consents,
  rightsRequests,
  breaches,
  auditLogs,
}) => {
  const d = useDict(language);
  const [report, setReport] = useState<ReportKey>('dept');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [busy, setBusy] = useState(false);

  const patById = useMemo(() => {
    const m: Record<string, Patient> = {};
    patients.forEach((p) => (m[p.id] = p));
    return m;
  }, [patients]);

  const filteredConsents = useMemo(() => {
    return consents.filter((c) => {
      const dt = (c.signedAt || c.createdAt).slice(0, 10);
      if (dateFrom && dt < dateFrom) return false;
      if (dateTo && dt > dateTo) return false;
      return true;
    });
  }, [consents, dateFrom, dateTo]);

  const tableData = useMemo((): { title: string; headers: string[]; rows: string[][] } => {
    const groupStats = (keyFn: (c: ConsentRecord) => string, title: string, label: string) => {
      const groups: Record<string, { total: number; signed: number; pending: number; withdrawn: number }> = {};
      filteredConsents.forEach((c) => {
        const k = keyFn(c) || 'General';
        if (!groups[k]) groups[k] = { total: 0, signed: 0, pending: 0, withdrawn: 0 };
        groups[k].total++;
        if (c.status === 'signed') groups[k].signed++;
        else if (c.status === 'withdrawn') groups[k].withdrawn++;
        else groups[k].pending++;
      });
      const rows = Object.entries(groups).map(([k, v]) => [
        k,
        String(v.total),
        String(v.signed),
        String(v.pending),
        String(v.withdrawn),
        `${v.total ? Math.round((v.signed / v.total) * 100) : 0}%`,
      ]);
      return {
        title,
        headers: [label, d.reports.total, d.reports.signed, d.reports.pending, d.reports.withdrawn, d.reports.complianceRate],
        rows,
      };
    };

    if (report === 'dept') {
      return groupStats((c) => patById[c.patientId]?.department || 'General', d.reports.byDepartment, d.patients.department);
    }
    if (report === 'type') {
      return groupStats((c) => c.patientType, d.reports.byPatientType, d.patients.patientType);
    }
    if (report === 'staff') {
      return groupStats((c) => c.capturedByName, d.reports.byStaff, d.consents.capturedBy);
    }
    if (report === 'withdrawals') {
      return {
        title: d.reports.withdrawalsSummary,
        headers: [d.consents.verificationId, d.patients.uhid, d.patients.name, d.common.date, d.consents.withdrawReason],
        rows: filteredConsents
          .filter((c) => c.status === 'withdrawn' || c.purposeChoices.some((p) => p.withdrawnAt))
          .map((c) => [c.verificationId, c.patientUhid, c.patientName, (c.withdrawnAt || c.updatedAt).slice(0, 10), c.withdrawnReason || '—']),
      };
    }
    if (report === 'rights') {
      return {
        title: d.reports.rightsSummary,
        headers: ['Ref', d.requests.requestType, d.requests.requesterName, d.requests.dueDate, d.common.status],
        rows: rightsRequests.map((r) => [r.referenceNo, d.requests.types[r.type], r.requesterName, r.dueDate, d.status[r.status]]),
      };
    }
    if (report === 'breach') {
      return {
        title: d.reports.breachSummary,
        headers: ['Ref', d.requests.incidentDate, d.requests.severity, d.requests.patientsCount, d.common.status],
        rows: breaches.map((b) => [b.referenceNo, b.incidentDate, b.severity, String(b.patientsAffectedCount), d.status[b.status]]),
      };
    }
    return {
      title: d.reports.auditExtract,
      headers: [d.audit.seq, d.audit.timestamp, d.audit.actor, d.audit.action, d.audit.summary],
      rows: auditLogs.slice(0, 80).map((a) => [String(a.seq), a.timestamp.slice(0, 19).replace('T', ' '), `${a.username} (${a.userRole})`, a.action, a.summary]),
    };
  }, [report, filteredConsents, patById, rightsRequests, breaches, auditLogs, d]);

  const handleExportCsv = async () => {
    const csv = [
      tableData.headers.map(escapeCsvCell).join(','),
      ...tableData.rows.map((r) => r.map(escapeCsvCell).join(',')),
    ].join('\n');
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `hlg-report-${report}.csv`);
    await repo.appendAudit('export', 'report', report, `Exported ${report} report to CSV`);
  };

  const handleExportPdf = async () => {
    setBusy(true);
    try {
      const sub = `${dateFrom || 'Start'} → ${dateTo || 'Today'} · ${new Date().toLocaleDateString()}`;
      const blob = await generateReportPdfBlob(tableData.title, sub, tableData.headers, tableData.rows, settings, language);
      downloadBlob(blob, `hlg-report-${report}-${language}.pdf`);
      await repo.appendAudit('export', 'report', report, `Exported ${report} report to PDF (${language})`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.reports.title}</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExportCsv} className={btnSecondaryCls}>
            <Download className="h-4 w-4" />
            {d.common.exportCsv}
          </button>
          <button type="button" disabled={busy} onClick={handleExportPdf} className={btnPrimaryCls}>
            <FileText className="h-4 w-4" />
            {d.common.exportPdf}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select className={inputCls} value={report} onChange={(e) => setReport(e.target.value as ReportKey)}>
          <option value="dept">{d.reports.byDepartment}</option>
          <option value="type">{d.reports.byPatientType}</option>
          <option value="staff">{d.reports.byStaff}</option>
          <option value="withdrawals">{d.reports.withdrawalsSummary}</option>
          <option value="rights">{d.reports.rightsSummary}</option>
          <option value="breach">{d.reports.breachSummary}</option>
          <option value="audit">{d.reports.auditExtract}</option>
        </select>
        <input className={inputCls} type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} aria-label={d.reports.dateFrom} />
        <input className={inputCls} type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} aria-label={d.reports.dateTo} />
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
              {tableData.headers.map((h) => (
                <th key={h} className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {tableData.rows.length === 0 ? (
              <tr>
                <td colSpan={tableData.headers.length} className="px-4 py-8 text-center text-slate-500">
                  {d.common.noData}
                </td>
              </tr>
            ) : (
              tableData.rows.map((r, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  {r.map((cell, ci) => (
                    <td key={ci} className="px-4 py-3 text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
