import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { AuditLogEntry, Language } from '../types';
import { useDict } from '../i18n/dictionary';
import { escapeCsvCell } from '../services/crypto';
import { repo } from '../services/repository';
import { downloadBlob, formatDateTime } from '../services/utils';
import { btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

export const AuditTrailView: React.FC<{
  language: Language;
  logs: AuditLogEntry[];
}> = ({ language, logs }) => {
  const d = useDict(language);
  const [query, setQuery] = useState('');
  const [chainState, setChainState] = useState<{ valid: boolean; totalEntries: number; brokenAtSeq?: number } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.summary.toLowerCase().includes(q) ||
        l.username.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q)
    );
  }, [logs, query]);

  const verify = async () => {
    const res = await repo.verifyAuditChain();
    setChainState(res);
  };

  const exportCsv = () => {
    const headers = ['Seq', 'Timestamp', 'Username', 'Role', 'Action', 'Entity', 'Summary', 'PrevHash', 'EntryHash'];
    const csv = [
      headers.join(','),
      ...filtered.map((l) =>
        [l.seq, l.timestamp, l.username, l.userRole, l.action, `${l.entityType}:${l.entityId || ''}`, l.summary, l.prevHash, l.entryHash]
          .map(escapeCsvCell)
          .join(',')
      ),
    ].join('\n');
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'hlg-audit-trail.csv');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.audit.title}</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{d.audit.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={verify} className={btnPrimaryCls}>
            <ShieldCheck className="h-4 w-4" />
            {d.audit.verifyChain}
          </button>
          <button type="button" onClick={exportCsv} className={btnSecondaryCls}>
            <Download className="h-4 w-4" />
            {d.common.exportCsv}
          </button>
        </div>
      </div>

      {chainState && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-semibold flex items-center gap-2 ${
            chainState.valid
              ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
              : 'border-hlg-red bg-red-50 dark:bg-red-950/30 text-hlg-red'
          }`}
        >
          {chainState.valid ? <CheckCircle2 className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
          {chainState.valid
            ? `${d.audit.chainValid} (${chainState.totalEntries})`
            : `${d.audit.chainBroken} (#${chainState.brokenAtSeq})`}
        </div>
      )}

      <div className="relative">
        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          className={`${inputCls} pl-10`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={d.common.search}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
              <th className="px-3 py-2.5">{d.audit.seq}</th>
              <th className="px-3 py-2.5">{d.audit.timestamp}</th>
              <th className="px-3 py-2.5">{d.audit.actor}</th>
              <th className="px-3 py-2.5">{d.audit.action}</th>
              <th className="px-3 py-2.5">{d.audit.summary}</th>
              <th className="px-3 py-2.5">{d.audit.hash}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((l) => (
              <tr key={l.id}>
                <td className="px-3 py-2.5 tabular-nums font-mono">{l.seq}</td>
                <td className="px-3 py-2.5 whitespace-nowrap tabular-nums">{formatDateTime(l.timestamp, language)}</td>
                <td className="px-3 py-2.5 whitespace-nowrap">{l.username} ({l.userRole})</td>
                <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{l.action}</td>
                <td className="px-3 py-2.5 min-w-[220px]">{l.summary}</td>
                <td className="px-3 py-2.5 font-mono text-[10px] text-slate-500">{l.entryHash.slice(0, 12)}…</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
