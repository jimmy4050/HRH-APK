import React, { useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  Printer,
  Search,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ConsentRecord,
  ConsentTemplate,
  HospitalSettings,
  Language,
  Patient,
  PatientType,
  UserRecord,
} from '../types';
import { useDict } from '../i18n/dictionary';
import {
  calculateAge,
  escapeCsvCell,
  generateId,
  maskMobile,
} from '../services/crypto';
import { getPermissions } from '../services/permissions';
import { repo } from '../services/repository';
import { generateConsentPdfBlob } from '../services/pdfService';
import { downloadBlob, formatDateTime, tLoc } from '../services/utils';
import {
  Field,
  Modal,
  StatusLabel,
  btnAccentCls,
  btnPrimaryCls,
  btnSecondaryCls,
  inputCls,
} from './CommonUI';

interface PatientsViewProps {
  user: UserRecord;
  settings: HospitalSettings;
  language: Language;
  patients: Patient[];
  consents: ConsentRecord[];
  templates: ConsentTemplate[];
  selectedPatientId: string | null;
  onSelectPatient: (id: string | null) => void;
  onPatientsChanged: () => Promise<void>;
  onConsentsChanged: () => Promise<void>;
  onStartConsent: (patientId: string, templateId?: string) => void;
  onOpenConsentDetail: (consentId: string) => void;
  openCreateInitially?: boolean;
  onClearCreateFlag?: () => void;
  onNotify: (msg: string) => void;
}

const EMPTY_PATIENT: Omit<Patient, 'id' | 'createdAt' | 'updatedAt' | 'createdBy'> = {
  uhid: '',
  name: '',
  dob: '1990-01-01',
  age: 36,
  sex: 'M',
  mobile: '',
  alternateContact: '',
  address: '',
  patientType: 'OP',
  wardBed: '',
  treatingDoctor: '',
  department: 'General Medicine',
  admissionDate: '',
  plannedProcedure: '',
  otDate: '',
  hasInsurance: false,
  insuranceScheme: '',
  preferredLanguage: 'en',
  isMinor: false,
  hasIncapacity: false,
  nomineeName: '',
  nomineeRelationship: '',
};

export const PatientsView: React.FC<PatientsViewProps> = ({
  user,
  settings,
  language,
  patients,
  consents,
  templates,
  selectedPatientId,
  onSelectPatient,
  onPatientsChanged,
  onConsentsChanged,
  onStartConsent,
  onOpenConsentDetail,
  openCreateInitially = false,
  onClearCreateFlag,
  onNotify,
}) => {
  const d = useDict(language);
  const perms = getPermissions(user.role);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | PatientType>('ALL');
  const [wardFilter, setWardFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'signed' | 'pending' | 'withdrawn' | 'emergency_pending'>('ALL');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [showForm, setShowForm] = useState(openCreateInitially);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState(EMPTY_PATIENT);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emgReason, setEmgReason] = useState('');
  const [emgDoctor, setEmgDoctor] = useState('');
  const [printingBulk, setPrintingBulk] = useState(false);

  React.useEffect(() => {
    if (openCreateInitially) {
      openAdd();
      onClearCreateFlag?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateInitially]);

  const wards = useMemo(() => {
    const s = new Set<string>();
    patients.forEach((p) => {
      if (p.wardBed) s.add(p.wardBed.split('/')[0].trim());
    });
    return Array.from(s).sort();
  }, [patients]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      if (typeFilter !== 'ALL' && p.patientType !== typeFilter) return false;
      if (wardFilter !== 'ALL' && !(p.wardBed || '').toLowerCase().includes(wardFilter.toLowerCase())) return false;
      if (statusFilter !== 'ALL') {
        const pc = consents.filter((c) => c.patientId === p.id);
        if (statusFilter === 'pending') {
          const hasAnySigned = pc.some((c) => c.status === 'signed');
          const hasPending = pc.some((c) => c.status === 'pending' || c.status === 'emergency_pending');
          if (!hasPending && hasAnySigned) return false;
        } else if (!pc.some((c) => c.status === statusFilter)) {
          return false;
        }
      }
      if (!q) return true;
      return (
        p.uhid.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.mobile.includes(q)
      );
    });
  }, [patients, query, typeFilter, wardFilter, statusFilter, consents]);

  const selectedPatient = selectedPatientId ? patients.find((p) => p.id === selectedPatientId) : null;
  const patientConsents = useMemo(
    () => (selectedPatient ? consents.filter((c) => c.patientId === selectedPatient.id) : []),
    [consents, selectedPatient]
  );

  const openAdd = () => {
    setEditing(null);
    const nextNum = 1001 + patients.length + Math.floor(Math.random() * 50);
    setForm({
      ...EMPTY_PATIENT,
      uhid: `HLG-${new Date().getFullYear()}-${nextNum}`,
      preferredLanguage: language,
      admissionDate: new Date().toISOString().slice(0, 10),
    });
    setShowForm(true);
  };

  const openEdit = (p: Patient) => {
    setEditing(p);
    setForm({
      uhid: p.uhid,
      name: p.name,
      dob: p.dob,
      age: p.age,
      sex: p.sex,
      mobile: p.mobile,
      alternateContact: p.alternateContact || '',
      address: p.address,
      patientType: p.patientType,
      wardBed: p.wardBed || '',
      treatingDoctor: p.treatingDoctor,
      department: p.department,
      admissionDate: p.admissionDate || '',
      plannedProcedure: p.plannedProcedure || '',
      otDate: p.otDate ? p.otDate.slice(0, 16) : '',
      hasInsurance: p.hasInsurance,
      insuranceScheme: p.insuranceScheme || '',
      preferredLanguage: p.preferredLanguage,
      isMinor: p.isMinor,
      hasIncapacity: p.hasIncapacity,
      nomineeName: p.nomineeName,
      nomineeRelationship: p.nomineeRelationship,
    });
    setShowForm(true);
  };

  const handleDobChange = (dob: string) => {
    const age = calculateAge(dob);
    setForm((prev) => ({
      ...prev,
      dob,
      age,
      isMinor: age < 18,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const record: Patient = {
      ...form,
      id: editing ? editing.id : generateId('pat'),
      age: form.dob ? calculateAge(form.dob) : form.age,
      isMinor: form.dob ? calculateAge(form.dob) < 18 : form.age < 18 || form.isMinor,
      otDate: form.otDate ? new Date(form.otDate).toISOString() : undefined,
      createdAt: editing ? editing.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: editing ? editing.createdBy : user.username,
    };
    await repo.savePatient(record, !editing);
    await onPatientsChanged();
    setShowForm(false);
    onSelectPatient(record.id);
    onNotify(d.common.save + ' ✓');
  };

  const toggleReveal = async (p: Patient) => {
    const next = new Set(revealedIds);
    if (next.has(p.id)) {
      next.delete(p.id);
    } else {
      next.add(p.id);
      await repo.appendAudit('reveal_pii', 'patient', p.id, `Revealed mobile number for ${p.uhid}`);
    }
    setRevealedIds(next);
  };

  const handleExportCsv = async () => {
    const headers = [
      'UHID',
      'Name',
      'DOB',
      'Age',
      'Sex',
      'Mobile',
      'Address',
      'Type',
      'WardBed',
      'Doctor',
      'Department',
      'AdmissionDate',
      'PlannedProcedure',
      'OTDate',
      'Insurance',
      'InsuranceScheme',
      'Language',
      'Minor',
      'Incapacity',
      'NomineeName',
      'NomineeRelation',
    ];
    const rows = filtered.map((p) =>
      [
        p.uhid,
        p.name,
        p.dob,
        p.age,
        p.sex,
        p.mobile,
        p.address,
        p.patientType,
        p.wardBed || '',
        p.treatingDoctor,
        p.department,
        p.admissionDate || '',
        p.plannedProcedure || '',
        p.otDate || '',
        p.hasInsurance ? 'Yes' : 'No',
        p.insuranceScheme || '',
        p.preferredLanguage,
        p.isMinor ? 'Yes' : 'No',
        p.hasIncapacity ? 'Yes' : 'No',
        p.nomineeName,
        p.nomineeRelationship,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `hlg-patients-${new Date().toISOString().slice(0, 10)}.csv`);
    await repo.appendAudit('export', 'patient', undefined, `Exported ${filtered.length} patients to CSV`);
  };

  const parseCsvLine = (line: string): string[] => {
    const cells: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  };

  const handleImportCsv = async (file: File) => {
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) throw new Error('empty');
      let count = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        if (!cols[0] || !cols[1]) continue;
        const dob = cols[2] || '1990-01-01';
        const age = calculateAge(dob);
        const p: Patient = {
          id: generateId('pat'),
          uhid: cols[0],
          name: cols[1],
          dob,
          age,
          sex: (cols[4] === 'F' || cols[4] === 'O' ? cols[4] : 'M') as 'M' | 'F' | 'O',
          mobile: cols[5] || '',
          address: cols[6] || '',
          patientType: (['OP', 'IP', 'OT', 'Emergency'].includes(cols[7]) ? cols[7] : 'OP') as PatientType,
          wardBed: cols[8] || '',
          treatingDoctor: cols[9] || '',
          department: cols[10] || 'General Medicine',
          admissionDate: cols[11] || undefined,
          plannedProcedure: cols[12] || undefined,
          otDate: cols[13] || undefined,
          hasInsurance: (cols[14] || '').toLowerCase() === 'yes',
          insuranceScheme: cols[15] || '',
          preferredLanguage: (['en', 'gu', 'hi'].includes(cols[16]) ? cols[16] : 'en') as Language,
          isMinor: age < 18,
          hasIncapacity: (cols[18] || '').toLowerCase() === 'yes',
          nomineeName: cols[19] || '',
          nomineeRelationship: cols[20] || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: user.username,
        };
        await repo.savePatient(p, true);
        count++;
      }
      await onPatientsChanged();
      onNotify(`${d.patients.csvImportSuccess} (${count})`);
    } catch {
      onNotify(d.patients.csvImportError);
    }
  };

  const handleBulkPrint = async (p: Patient) => {
    const signedOrActive = consents.filter((c) => c.patientId === p.id && c.status !== 'expired');
    if (signedOrActive.length === 0) {
      onNotify(d.common.noData);
      return;
    }
    setPrintingBulk(true);
    try {
      const map: Record<string, Patient> = { [p.id]: p };
      const blob = await generateConsentPdfBlob(signedOrActive, map, settings, p.preferredLanguage, false);
      downloadBlob(blob, `${p.uhid}-admission-set.pdf`);
      await repo.appendAudit('print', 'patient', p.id, `Bulk printed ${signedOrActive.length} consents for ${p.uhid}`);
      onNotify(d.consents.downloadPdf + ' ✓');
    } finally {
      setPrintingBulk(false);
    }
  };

  const handleDeclareEmergency = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    const tpl = templates.find((t) => t.id === 'tpl-17') || templates[0];
    const now = new Date().toISOString();
    const rec: ConsentRecord = {
      id: generateId('con'),
      verificationId: `HLG-${new Date().getFullYear()}-${Math.random().toString(16).slice(2, 10).toUpperCase()}`,
      patientId: selectedPatient.id,
      patientUhid: selectedPatient.uhid,
      patientName: selectedPatient.name,
      patientType: 'Emergency',
      templateId: tpl.id,
      templateCode: tpl.code,
      templateVersion: tpl.version,
      templateTitleSnapshot: tpl.title,
      templateSectionsSnapshot: tpl.sections,
      templatePurposesSnapshot: tpl.purposes,
      legalReviewSnapshot: tpl.legalReviewStatus,
      language: selectedPatient.preferredLanguage,
      status: 'emergency_pending',
      purposeChoices: tpl.purposes.map((pu) => ({ key: pu.key, essential: pu.essential, granted: pu.essential })),
      affirmativeTick: false,
      assistedConsent: false,
      emergencyDetails: {
        reason: emgReason,
        startedAt: now,
        doctorName: emgDoctor || user.fullName,
      },
      capturedByUserId: user.id,
      capturedByName: user.fullName,
      deviceId: settings.deviceId,
      createdAt: now,
      updatedAt: now,
    };
    await repo.saveConsent(rec, 'emergency_declared');
    await onConsentsChanged();
    setShowEmergencyModal(false);
    setEmgReason('');
    onNotify(d.wizard.emergencySaved);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.patients.title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleExportCsv} className={btnSecondaryCls}>
            <Download className="h-4 w-4" />
            {d.common.exportCsv}
          </button>
          {perms.canImportPatients && (
            <>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImportCsv(f);
                  e.target.value = '';
                }}
              />
              <button type="button" onClick={() => fileRef.current?.click()} className={btnSecondaryCls}>
                <Upload className="h-4 w-4" />
                {d.common.importCsv}
              </button>
            </>
          )}
          {perms.canRegisterPatients && (
            <button type="button" onClick={openAdd} className={btnPrimaryCls}>
              <UserPlus className="h-4 w-4" />
              {d.patients.addPatient}
            </button>
          )}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            className={`${inputCls} pl-10`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={d.patients.searchPlaceholder}
          />
        </div>
        <select
          className={`${inputCls} md:col-span-2`}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'ALL' | PatientType)}
        >
          <option value="ALL">{d.common.all} ({d.patients.patientType})</option>
          <option value="OP">{d.patientTypes.OP}</option>
          <option value="IP">{d.patientTypes.IP}</option>
          <option value="OT">{d.patientTypes.OT}</option>
          <option value="Emergency">{d.patientTypes.Emergency}</option>
        </select>
        <select
          className={`${inputCls} md:col-span-3`}
          value={wardFilter}
          onChange={(e) => setWardFilter(e.target.value)}
        >
          <option value="ALL">{d.patients.allWards}</option>
          {wards.map((w) => (
            <option key={w} value={w}>{w}</option>
          ))}
        </select>
        <select
          className={`${inputCls} md:col-span-2`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
        >
          <option value="ALL">{d.common.all} ({d.common.status})</option>
          <option value="signed">{d.status.signed}</option>
          <option value="pending">{d.status.pending}</option>
          <option value="withdrawn">{d.status.withdrawn}</option>
          <option value="emergency_pending">{d.status.emergency_pending}</option>
        </select>
      </div>

      {/* Split layout on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className={`${selectedPatient ? 'lg:col-span-6' : 'lg:col-span-12'} rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden`}>
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">{d.common.noData}</div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((p) => {
                const isSelected = selectedPatient?.id === p.id;
                const pc = consents.filter((c) => c.patientId === p.id);
                const revealed = revealedIds.has(p.id);
                return (
                  <div
                    key={p.id}
                    className={`px-4 sm:px-5 py-3.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-hlg-blue-light/80 dark:bg-blue-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                    onClick={() => onSelectPatient(p.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">
                          {p.name}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                          {p.uhid} · {p.patientType} · {p.age}/{p.sex} · {p.department}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                          <span>{revealed ? p.mobile : maskMobile(p.mobile)}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleReveal(p);
                            }}
                            className="inline-flex items-center gap-1 text-hlg-blue dark:text-blue-300 font-semibold hover:underline"
                          >
                            {revealed ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            {revealed ? d.common.hide : d.common.reveal}
                          </button>
                          {(p.isMinor || p.hasIncapacity) && (
                            <span className="text-hlg-red dark:text-red-400 font-semibold">
                              · {d.patients.guardianRequiredTag}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-semibold text-hlg-blue dark:text-blue-300 tabular-nums">
                          {pc.length} {d.nav.consents}
                        </div>
                        <div className="text-[11px] text-slate-500 uppercase mt-0.5">{p.preferredLanguage}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Patient Profile & Consent Timeline */}
        {selectedPatient && (
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{selectedPatient.name}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {selectedPatient.uhid} · {d.patientTypes[selectedPatient.patientType]} · {selectedPatient.age}y / {selectedPatient.sex} · {selectedPatient.preferredLanguage.toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectPatient(null)}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedPatient.isMinor && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                {d.patients.childProtectionNote}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-slate-500 block">{d.patients.wardBed}</span><span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPatient.wardBed || '—'}</span></div>
              <div><span className="text-slate-500 block">{d.patients.treatingDoctor}</span><span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPatient.treatingDoctor || '—'}</span></div>
              <div><span className="text-slate-500 block">{d.patients.insurance}</span><span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPatient.hasInsurance ? `${d.common.yes} (${selectedPatient.insuranceScheme || 'TPA'})` : d.common.no}</span></div>
              <div><span className="text-slate-500 block">{d.patients.nomineeName}</span><span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPatient.nomineeName ? `${selectedPatient.nomineeName} (${selectedPatient.nomineeRelationship})` : '—'}</span></div>
              {selectedPatient.plannedProcedure && (
                <div className="col-span-2"><span className="text-slate-500 block">{d.patients.plannedProcedure}</span><span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPatient.plannedProcedure} · {formatDateTime(selectedPatient.otDate, language)}</span></div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(perms.canCaptureOpIpConsent || perms.canCaptureOtConsent) && (
                <button type="button" onClick={() => onStartConsent(selectedPatient.id)} className={btnPrimaryCls}>
                  <FilePlus2 className="h-4 w-4" />
                  {d.patients.startConsent}
                </button>
              )}
              {perms.canEditPatients && (
                <button type="button" onClick={() => openEdit(selectedPatient)} className={btnSecondaryCls}>
                  {d.common.edit}
                </button>
              )}
              <button
                type="button"
                disabled={printingBulk}
                onClick={() => handleBulkPrint(selectedPatient)}
                className={btnSecondaryCls}
              >
                <Printer className="h-4 w-4" />
                {d.patients.bulkPrintAdmission}
              </button>
              {perms.canDeclareEmergency && (
                <button
                  type="button"
                  onClick={() => {
                    setEmgDoctor(selectedPatient.treatingDoctor || user.fullName);
                    setShowEmergencyModal(true);
                  }}
                  className={btnAccentCls}
                >
                  <AlertOctagon className="h-4 w-4" />
                  {d.patients.emergencyFlagBtn}
                </button>
              )}
            </div>

            {/* Consent Timeline */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
                {d.patients.consentTimeline} ({patientConsents.length})
              </h3>
              {patientConsents.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">{d.common.noData}</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {patientConsents.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onOpenConsentDetail(c.id)}
                      className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {c.templateCode} · {tLoc(c.templateTitleSnapshot, language)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {formatDateTime(c.signedAt || c.createdAt, language)} · v{c.templateVersion} · {c.language.toUpperCase()}
                        </div>
                      </div>
                      <StatusLabel status={c.status} lang={language} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Patient Modal */}
      {showForm && (
        <Modal
          title={editing ? d.patients.editPatient : d.patients.addPatient}
          onClose={() => setShowForm(false)}
          maxWidth="max-w-2xl"
        >
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Field label={d.patients.uhid} required>
              <input className={inputCls} value={form.uhid} onChange={(e) => setForm({ ...form, uhid: e.target.value })} required />
            </Field>
            <Field label={d.patients.name} required>
              <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label={d.patients.dob} required>
              <input className={inputCls} type="date" value={form.dob} onChange={(e) => handleDobChange(e.target.value)} required />
            </Field>
            <Field label={d.patients.sex} required>
              <select className={inputCls} value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value as 'M' | 'F' | 'O' })}>
                <option value="M">{d.patients.male}</option>
                <option value="F">{d.patients.female}</option>
                <option value="O">{d.patients.other}</option>
              </select>
            </Field>
            <Field label={d.patients.mobile} required>
              <input className={inputCls} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required />
            </Field>
            <Field label={d.patients.alternateContact}>
              <input className={inputCls} value={form.alternateContact || ''} onChange={(e) => setForm({ ...form, alternateContact: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label={d.patients.address}>
                <input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </Field>
            </div>
            <Field label={d.patients.patientType} required>
              <select className={inputCls} value={form.patientType} onChange={(e) => setForm({ ...form, patientType: e.target.value as PatientType })}>
                <option value="OP">{d.patientTypes.OP}</option>
                <option value="IP">{d.patientTypes.IP}</option>
                <option value="OT">{d.patientTypes.OT}</option>
                <option value="Emergency">{d.patientTypes.Emergency}</option>
              </select>
            </Field>
            <Field label={d.patients.preferredLanguage} required>
              <select className={inputCls} value={form.preferredLanguage} onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value as Language })}>
                <option value="en">English</option>
                <option value="gu">ગુજરાતી (Gujarati)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </Field>
            <Field label={d.patients.wardBed}>
              <input className={inputCls} value={form.wardBed || ''} onChange={(e) => setForm({ ...form, wardBed: e.target.value })} />
            </Field>
            <Field label={d.patients.department}>
              <input className={inputCls} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </Field>
            <Field label={d.patients.treatingDoctor}>
              <input className={inputCls} value={form.treatingDoctor} onChange={(e) => setForm({ ...form, treatingDoctor: e.target.value })} />
            </Field>
            <Field label={d.patients.admissionDate}>
              <input className={inputCls} type="date" value={form.admissionDate || ''} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} />
            </Field>
            {form.patientType === 'OT' && (
              <>
                <Field label={d.patients.plannedProcedure}>
                  <input className={inputCls} value={form.plannedProcedure || ''} onChange={(e) => setForm({ ...form, plannedProcedure: e.target.value })} />
                </Field>
                <Field label={d.patients.otDate}>
                  <input className={inputCls} type="datetime-local" value={form.otDate || ''} onChange={(e) => setForm({ ...form, otDate: e.target.value })} />
                </Field>
              </>
            )}
            <Field label={d.patients.nomineeName}>
              <input className={inputCls} value={form.nomineeName} onChange={(e) => setForm({ ...form, nomineeName: e.target.value })} />
            </Field>
            <Field label={d.patients.nomineeRelationship}>
              <input className={inputCls} value={form.nomineeRelationship} onChange={(e) => setForm({ ...form, nomineeRelationship: e.target.value })} />
            </Field>
            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                <input
                  type="checkbox"
                  checked={form.hasInsurance}
                  onChange={(e) => setForm({ ...form, hasInsurance: e.target.checked })}
                  className="h-5 w-5 accent-hlg-blue"
                />
                {d.patients.insurance}
              </label>
              {form.hasInsurance && (
                <input
                  className={inputCls}
                  placeholder={d.patients.insuranceScheme}
                  value={form.insuranceScheme || ''}
                  onChange={(e) => setForm({ ...form, insuranceScheme: e.target.value })}
                />
              )}
              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                <input
                  type="checkbox"
                  checked={form.isMinor}
                  onChange={(e) => setForm({ ...form, isMinor: e.target.checked })}
                  className="h-5 w-5 accent-hlg-red"
                />
                {d.patients.minorFlag} ({form.age}y)
              </label>
              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                <input
                  type="checkbox"
                  checked={form.hasIncapacity}
                  onChange={(e) => setForm({ ...form, hasIncapacity: e.target.checked })}
                  className="h-5 w-5 accent-hlg-red"
                />
                {d.patients.incapacityFlag}
              </label>
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button type="button" onClick={() => setShowForm(false)} className={btnSecondaryCls}>
                {d.common.cancel}
              </button>
              <button type="submit" className={btnPrimaryCls}>
                {d.common.save}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Emergency Deferred Consent Modal */}
      {showEmergencyModal && selectedPatient && (
        <Modal title={d.wizard.emergencyHeading} onClose={() => setShowEmergencyModal(false)}>
          <form onSubmit={handleDeclareEmergency} className="space-y-4">
            <Field label={d.wizard.emergencyReason} required>
              <textarea
                className={`${inputCls} min-h-[90px]`}
                value={emgReason}
                onChange={(e) => setEmgReason(e.target.value)}
                required
              />
            </Field>
            <Field label={d.wizard.emergencyDoctor} required>
              <input className={inputCls} value={emgDoctor} onChange={(e) => setEmgDoctor(e.target.value)} required />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowEmergencyModal(false)} className={btnSecondaryCls}>
                {d.common.cancel}
              </button>
              <button type="submit" className={btnAccentCls}>
                {d.wizard.emergencyConfirm}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
