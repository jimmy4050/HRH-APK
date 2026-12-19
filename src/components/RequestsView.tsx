import React, { useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import {
  BreachIncident,
  ConsentRecord,
  Language,
  RightsRequest,
  RightsRequestStatus,
  RightsRequestType,
  UserRecord,
} from '../types';
import { useDict } from '../i18n/dictionary';
import { generateId } from '../services/crypto';
import { getPermissions } from '../services/permissions';
import { repo } from '../services/repository';
import { formatDate, formatDateTime, tLoc } from '../services/utils';
import { Field, Modal, StatusLabel, btnAccentCls, btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

interface RequestsViewProps {
  user: UserRecord;
  language: Language;
  rightsRequests: RightsRequest[];
  breaches: BreachIncident[];
  consents: ConsentRecord[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const RequestsView: React.FC<RequestsViewProps> = ({
  user,
  language,
  rightsRequests,
  breaches,
  consents,
  onRefresh,
  onNotify,
}) => {
  const d = useDict(language);
  const perms = getPermissions(user.role);
  const [tab, setTab] = useState<'rights' | 'breach' | 'retention'>('rights');

  // Rights modal
  const [showReqModal, setShowReqModal] = useState(false);
  const [editReq, setEditReq] = useState<RightsRequest | null>(null);
  const [reqForm, setReqForm] = useState<{
    requesterName: string;
    contact: string;
    patientUhid: string;
    type: RightsRequestType;
    description: string;
    dueDate: string;
    status: RightsRequestStatus;
    assignedOwner: string;
    resolutionNotes: string;
    rejectionReason: string;
  }>({
    requesterName: '',
    contact: '',
    patientUhid: '',
    type: 'access',
    description: '',
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    status: 'open',
    assignedOwner: user.fullName,
    resolutionNotes: '',
    rejectionReason: '',
  });

  // Breach modal
  const [showBreachModal, setShowBreachModal] = useState(false);
  const [breachForm, setBreachForm] = useState<{
    incidentDate: string;
    discoveredDate: string;
    severity: BreachIncident['severity'];
    description: string;
    dataAffected: string;
    patientsAffectedCount: number;
    actionsTaken: string;
    dpbInformed: boolean;
    dpbInformedDate: string;
    patientsInformed: boolean;
    patientsInformedDate: string;
    status: BreachIncident['status'];
  }>({
    incidentDate: new Date().toISOString().slice(0, 10),
    discoveredDate: new Date().toISOString().slice(0, 10),
    severity: 'low',
    description: '',
    dataAffected: '',
    patientsAffectedCount: 1,
    actionsTaken: '',
    dpbInformed: false,
    dpbInformedDate: '',
    patientsInformed: false,
    patientsInformedDate: '',
    status: 'investigating',
  });

  const [deleteTarget, setDeleteTarget] = useState<ConsentRecord | null>(null);

  const dueForRetention = consents.filter(
    (c) => c.reviewDueAt && new Date(c.reviewDueAt) <= new Date()
  );

  const openNewReq = () => {
    setEditReq(null);
    setReqForm({
      requesterName: '',
      contact: '',
      patientUhid: '',
      type: 'access',
      description: '',
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      status: 'open',
      assignedOwner: user.fullName,
      resolutionNotes: '',
      rejectionReason: '',
    });
    setShowReqModal(true);
  };

  const openEditReq = (r: RightsRequest) => {
    setEditReq(r);
    setReqForm({
      requesterName: r.requesterName,
      contact: r.contact,
      patientUhid: r.patientUhid || '',
      type: r.type,
      description: r.description,
      dueDate: r.dueDate,
      status: r.status,
      assignedOwner: r.assignedOwner,
      resolutionNotes: r.resolutionNotes || '',
      rejectionReason: r.rejectionReason || '',
    });
    setShowReqModal(true);
  };

  const saveReq = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const item: RightsRequest = {
      id: editReq ? editReq.id : generateId('req'),
      referenceNo: editReq ? editReq.referenceNo : `DPR-${new Date().getFullYear()}-${String(rightsRequests.length + 1).padStart(3, '0')}`,
      requesterName: reqForm.requesterName,
      contact: reqForm.contact,
      patientUhid: reqForm.patientUhid || undefined,
      type: reqForm.type,
      description: reqForm.description,
      requestDate: editReq ? editReq.requestDate : now.slice(0, 10),
      dueDate: reqForm.dueDate,
      status: reqForm.status,
      assignedOwner: reqForm.assignedOwner,
      resolutionNotes: reqForm.resolutionNotes || undefined,
      rejectionReason: reqForm.status === 'rejected' ? reqForm.rejectionReason : undefined,
      createdAt: editReq ? editReq.createdAt : now,
      updatedAt: now,
    };
    await repo.saveRightsRequest(item, !editReq);
    await onRefresh();
    setShowReqModal(false);
    onNotify(d.common.save + ' ✓');
  };

  const saveBreach = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const item: BreachIncident = {
      id: generateId('br'),
      referenceNo: `BR-${new Date().getFullYear()}-${String(breaches.length + 1).padStart(3, '0')}`,
      incidentDate: breachForm.incidentDate,
      discoveredDate: breachForm.discoveredDate,
      severity: breachForm.severity,
      description: breachForm.description,
      dataAffected: breachForm.dataAffected,
      patientsAffectedCount: Number(breachForm.patientsAffectedCount) || 0,
      actionsTaken: breachForm.actionsTaken,
      dpbInformed: breachForm.dpbInformed,
      dpbInformedDate: breachForm.dpbInformed ? breachForm.dpbInformedDate : undefined,
      patientsInformed: breachForm.patientsInformed,
      patientsInformedDate: breachForm.patientsInformed ? breachForm.patientsInformedDate : undefined,
      status: breachForm.status,
      loggedBy: user.username,
      createdAt: now,
      updatedAt: now,
    };
    await repo.saveBreach(item, true);
    await onRefresh();
    setShowBreachModal(false);
    onNotify(d.common.save + ' ✓');
  };

  const confirmDeleteRetention = async () => {
    if (!deleteTarget) return;
    await repo.deleteExpiredConsent(deleteTarget.id, deleteTarget.verificationId);
    await onRefresh();
    setDeleteTarget(null);
    onNotify(d.common.delete + ' ✓');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.requests.title}</h1>
        <div className="flex flex-wrap gap-2">
          {tab === 'rights' && (
            <button type="button" onClick={openNewReq} className={btnPrimaryCls}>
              <Plus className="h-4 w-4" />
              {d.requests.newRequest}
            </button>
          )}
          {tab === 'breach' && perms.canManageBreaches && (
            <button type="button" onClick={() => setShowBreachModal(true)} className={btnAccentCls}>
              <Plus className="h-4 w-4" />
              {d.requests.newBreach}
            </button>
          )}
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 p-1 w-full sm:w-fit">
        {(['rights', 'breach', 'retention'] as const).map((tKey) => (
          <button
            key={tKey}
            type="button"
            onClick={() => setTab(tKey)}
            className={`min-h-[40px] flex-1 sm:flex-none rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === tKey
                ? 'bg-white dark:bg-slate-900 text-hlg-blue dark:text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {tKey === 'rights' ? d.requests.rightsTab : tKey === 'breach' ? d.requests.breachTab : d.requests.retentionTab}
          </button>
        ))}
      </div>

      {tab === 'rights' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {rightsRequests.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">{d.requests.noRequests}</div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {rightsRequests.map((r) => {
                const isOverdue = (r.status === 'open' || r.status === 'in_progress') && new Date(r.dueDate) < new Date();
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => perms.canManageRightsRequests && openEditReq(r)}
                    className={`w-full px-5 py-4 text-left flex flex-wrap items-start justify-between gap-3 transition-colors ${
                      isOverdue ? 'bg-red-50/70 dark:bg-red-950/25' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{r.referenceNo}</span>
                        <span className="text-xs font-semibold text-hlg-blue dark:text-blue-300">
                          · {d.requests.types[r.type]}
                        </span>
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-hlg-red dark:text-red-400">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {d.common.overdue}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">{r.requesterName} · {r.description}</div>
                      <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                        {d.requests.dueDate}: {formatDate(r.dueDate, language)} · {d.requests.assignedOwner}: {r.assignedOwner}
                      </div>
                    </div>
                    <StatusLabel status={r.status} lang={language} />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'breach' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {breaches.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">{d.requests.noBreaches}</div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {breaches.map((b) => (
                <div key={b.id} className="px-5 py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {b.referenceNo} · <span className="uppercase text-hlg-red">{b.severity}</span>
                    </div>
                    <StatusLabel status={b.status} lang={language} />
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{b.description}</p>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    {d.requests.incidentDate}: {formatDate(b.incidentDate, language)} · {d.requests.patientsCount}: {b.patientsAffectedCount} · DPB: {b.dpbInformed ? d.common.yes : d.common.no} · Patients: {b.patientsInformed ? d.common.yes : d.common.no}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'retention' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 text-sm font-bold text-slate-900 dark:text-slate-100">
            {d.consents.dueForRetentionReview} ({dueForRetention.length})
          </div>
          {dueForRetention.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">{d.dashboard.noDueForReview}</div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {dueForRetention.map((c) => (
                <div key={c.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {c.templateCode} · {tLoc(c.templateTitleSnapshot, language)}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {c.patientName} ({c.patientUhid}) · {c.verificationId} · Review due: {formatDateTime(c.reviewDueAt, language)}
                    </div>
                  </div>
                  {perms.canApproveRetentionDeletion && (
                    <button type="button" onClick={() => setDeleteTarget(c)} className={btnAccentCls}>
                      <Trash2 className="h-4 w-4" />
                      {d.consents.approveDeletion}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rights Request Modal */}
      {showReqModal && (
        <Modal title={d.requests.newRequest} onClose={() => setShowReqModal(false)}>
          <form onSubmit={saveReq} className="space-y-3.5">
            <Field label={d.requests.requestType} required>
              <select className={inputCls} value={reqForm.type} onChange={(e) => setReqForm({ ...reqForm, type: e.target.value as RightsRequestType })}>
                {(Object.keys(d.requests.types) as RightsRequestType[]).map((k) => (
                  <option key={k} value={k}>{d.requests.types[k]}</option>
                ))}
              </select>
            </Field>
            <Field label={d.requests.requesterName} required>
              <input className={inputCls} value={reqForm.requesterName} onChange={(e) => setReqForm({ ...reqForm, requesterName: e.target.value })} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={d.requests.contact} required>
                <input className={inputCls} value={reqForm.contact} onChange={(e) => setReqForm({ ...reqForm, contact: e.target.value })} required />
              </Field>
              <Field label={d.patients.uhid}>
                <input className={inputCls} value={reqForm.patientUhid} onChange={(e) => setReqForm({ ...reqForm, patientUhid: e.target.value })} />
              </Field>
            </div>
            <Field label={d.requests.description} required>
              <textarea className={`${inputCls} min-h-[76px]`} value={reqForm.description} onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={d.requests.dueDate} required>
                <input className={inputCls} type="date" value={reqForm.dueDate} onChange={(e) => setReqForm({ ...reqForm, dueDate: e.target.value })} required />
              </Field>
              <Field label={d.common.status}>
                <select className={inputCls} value={reqForm.status} onChange={(e) => setReqForm({ ...reqForm, status: e.target.value as RightsRequestStatus })}>
                  <option value="open">{d.status.open}</option>
                  <option value="in_progress">{d.status.in_progress}</option>
                  <option value="resolved">{d.status.resolved}</option>
                  <option value="rejected">{d.status.rejected}</option>
                </select>
              </Field>
            </div>
            <Field label={d.requests.assignedOwner}>
              <input className={inputCls} value={reqForm.assignedOwner} onChange={(e) => setReqForm({ ...reqForm, assignedOwner: e.target.value })} />
            </Field>
            <Field label={d.requests.resolutionNotes}>
              <textarea className={`${inputCls} min-h-[60px]`} value={reqForm.resolutionNotes} onChange={(e) => setReqForm({ ...reqForm, resolutionNotes: e.target.value })} />
            </Field>
            {reqForm.status === 'rejected' && (
              <Field label={d.requests.rejectionReason} required>
                <input className={inputCls} value={reqForm.rejectionReason} onChange={(e) => setReqForm({ ...reqForm, rejectionReason: e.target.value })} required />
              </Field>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowReqModal(false)} className={btnSecondaryCls}>{d.common.cancel}</button>
              <button type="submit" className={btnPrimaryCls}>{d.common.save}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Breach Modal */}
      {showBreachModal && (
        <Modal title={d.requests.newBreach} onClose={() => setShowBreachModal(false)} maxWidth="max-w-xl">
          <form onSubmit={saveBreach} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Field label={d.requests.incidentDate} required>
                <input className={inputCls} type="date" value={breachForm.incidentDate} onChange={(e) => setBreachForm({ ...breachForm, incidentDate: e.target.value })} required />
              </Field>
              <Field label={d.requests.severity} required>
                <select className={inputCls} value={breachForm.severity} onChange={(e) => setBreachForm({ ...breachForm, severity: e.target.value as BreachIncident['severity'] })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </Field>
            </div>
            <Field label={d.requests.description} required>
              <textarea className={`${inputCls} min-h-[70px]`} value={breachForm.description} onChange={(e) => setBreachForm({ ...breachForm, description: e.target.value })} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={d.requests.dataAffected} required>
                <input className={inputCls} value={breachForm.dataAffected} onChange={(e) => setBreachForm({ ...breachForm, dataAffected: e.target.value })} required />
              </Field>
              <Field label={d.requests.patientsCount} required>
                <input className={inputCls} type="number" min={0} value={breachForm.patientsAffectedCount} onChange={(e) => setBreachForm({ ...breachForm, patientsAffectedCount: Number(e.target.value) })} required />
              </Field>
            </div>
            <Field label={d.requests.actionsTaken} required>
              <textarea className={`${inputCls} min-h-[64px]`} value={breachForm.actionsTaken} onChange={(e) => setBreachForm({ ...breachForm, actionsTaken: e.target.value })} required />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={breachForm.dpbInformed} onChange={(e) => setBreachForm({ ...breachForm, dpbInformed: e.target.checked })} className="h-4 w-4 accent-hlg-blue" />
                {d.requests.dpbInformed}
              </label>
              {breachForm.dpbInformed && (
                <input className={inputCls} type="date" value={breachForm.dpbInformedDate} onChange={(e) => setBreachForm({ ...breachForm, dpbInformedDate: e.target.value })} />
              )}
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={breachForm.patientsInformed} onChange={(e) => setBreachForm({ ...breachForm, patientsInformed: e.target.checked })} className="h-4 w-4 accent-hlg-blue" />
                {d.requests.patientsInformed}
              </label>
              {breachForm.patientsInformed && (
                <input className={inputCls} type="date" value={breachForm.patientsInformedDate} onChange={(e) => setBreachForm({ ...breachForm, patientsInformedDate: e.target.value })} />
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowBreachModal(false)} className={btnSecondaryCls}>{d.common.cancel}</button>
              <button type="submit" className={btnAccentCls}>{d.common.save}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Confirm Retention Deletion Modal */}
      {deleteTarget && (
        <Modal title={d.consents.approveDeletion} onClose={() => setDeleteTarget(null)}>
          <p className="text-sm text-slate-700 dark:text-slate-200 mb-4">{d.consents.confirmDeleteMsg}</p>
          <p className="text-xs font-mono text-slate-500 mb-4">{deleteTarget.verificationId} · {deleteTarget.patientUhid}</p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeleteTarget(null)} className={btnSecondaryCls}>{d.common.cancel}</button>
            <button type="button" onClick={confirmDeleteRetention} className={btnAccentCls}>{d.consents.approveDeletion}</button>
          </div>
        </Modal>
      )}
    </div>
  );
};
