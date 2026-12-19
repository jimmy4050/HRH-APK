import React, { useState } from 'react';
import { CheckCircle2, QrCode, ShieldAlert } from 'lucide-react';
import { ConsentRecord, Language } from '../types';
import { useDict } from '../i18n/dictionary';
import { repo } from '../services/repository';
import { formatDateTime, tLoc } from '../services/utils';
import { btnPrimaryCls, inputCls } from './CommonUI';

export const VerifyDocumentView: React.FC<{ language: Language }> = ({ language }) => {
  const d = useDict(language);
  const [input, setInput] = useState('');
  const [result, setResult] = useState<{
    found: boolean;
    record?: ConsentRecord;
    hashMatches?: boolean;
    computedHash?: string;
  } | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    let vId = input.trim();
    if (vId.startsWith('{')) {
      try {
        const parsed = JSON.parse(vId);
        if (parsed.vId) vId = String(parsed.vId);
      } catch {
        // treat as raw ID
      }
    }
    if (!vId) return;
    const res = await repo.verifyConsentById(vId);
    setResult(res);
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <QrCode className="h-6 w-6 text-hlg-blue" />
          {d.consents.verifyTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{d.consents.verifySubtitle}</p>
      </div>

      <form onSubmit={handleVerify} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <input
          className={`${inputCls} font-mono`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={d.consents.enterVerificationId}
          required
        />
        <button type="submit" className={btnPrimaryCls}>
          {d.consents.verifyBtn}
        </button>
      </form>

      {result && (
        <div
          className={`rounded-2xl border p-5 space-y-3 ${
            !result.found || !result.hashMatches
              ? 'border-hlg-red bg-red-50 dark:bg-red-950/30 text-hlg-red dark:text-red-300'
              : 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            {result.found && result.hashMatches ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-hlg-red" />
            )}
            {!result.found
              ? d.consents.verifyNotFound
              : result.hashMatches
              ? d.consents.verifyMatch
              : d.consents.verifyMismatch}
          </div>
          {result.record && (
            <div className="text-xs space-y-1 text-slate-800 dark:text-slate-200 pt-2 border-t border-black/10">
              <div><strong>{d.patients.name}:</strong> {result.record.patientName} ({result.record.patientUhid})</div>
              <div><strong>{d.consents.templateUsed}:</strong> {result.record.templateCode} v{result.record.templateVersion} — {tLoc(result.record.templateTitleSnapshot, language)}</div>
              <div><strong>{d.common.status}:</strong> {d.status[result.record.status]}</div>
              <div><strong>{d.consents.signedOn}:</strong> {formatDateTime(result.record.signedAt || result.record.createdAt, language)}</div>
              <div className="font-mono break-all pt-1"><strong>Stored SHA-256:</strong> {result.record.sha256Hash}</div>
              <div className="font-mono break-all"><strong>Recomputed:</strong> {result.computedHash}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
