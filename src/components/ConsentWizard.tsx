import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileCheck2,
  Plus,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ConsentRecord,
  ConsentTemplate,
  DisclosureRecipient,
  GuardianDetails,
  HospitalSettings,
  Language,
  Patient,
  PurposeChoiceState,
  UserRecord,
} from '../types';
import { useDict } from '../i18n/dictionary';
import { generateId, generateVerificationId } from '../services/crypto';
import { repo } from '../services/repository';
import { generateConsentPdfBlob } from '../services/pdfService';
import { downloadBlob, speakText, stopSpeaking, tLoc } from '../services/utils';
import { SignaturePad } from './SignaturePad';
import { Field, LanguageSwitcher, btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

interface ConsentWizardProps {
  user: UserRecord;
  settings: HospitalSettings;
  appLanguage: Language;
  patients: Patient[];
  templates: ConsentTemplate[];
  initialPatientId?: string;
  initialTemplateId?: string;
  onCancel: () => void;
  onSaved: (record: ConsentRecord) => Promise<void>;
}

export const ConsentWizard: React.FC<ConsentWizardProps> = ({
  user,
  settings,
  appLanguage,
  patients,
  templates,
  initialPatientId,
  initialTemplateId,
  onCancel,
  onSaved,
}) => {
  const activeTemplates = useMemo(() => templates.filter((t) => t.active), [templates]);
  const initialPatient = patients.find((p) => p.id === initialPatientId);
  const [step, setStep] = useState(1);
  const [patientId, setPatientId] = useState(initialPatientId || patients[0]?.id || '');
  const [templateId, setTemplateId] = useState(initialTemplateId || activeTemplates[0]?.id || '');
  const [consentLang, setConsentLang] = useState<Language>(initialPatient?.preferredLanguage || appLanguage);
  const [noticeAck, setNoticeAck] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [purposeMap, setPurposeMap] = useState<Record<string, boolean>>({});
  const [recipients, setRecipients] = useState<DisclosureRecipient[]>([
    { name: initialPatient?.nomineeName || '', relationship: initialPatient?.nomineeRelationship || '' },
  ]);
  const [siteMarkingConfirmed, setSiteMarkingConfirmed] = useState(false);
  const [siteMarkingLocation, setSiteMarkingLocation] = useState('');
  const [assistedConsent, setAssistedConsent] = useState(false);
  const [affirmativeTick, setAffirmativeTick] = useState(false);
  const [guardian, setGuardian] = useState<GuardianDetails>({
    name: initialPatient?.nomineeName || '',
    relationship: initialPatient?.nomineeRelationship || 'Parent',
    idType: 'Aadhaar',
    idLast4: '',
    declarationConfirmed: false,
  });
  const [patientSignature, setPatientSignature] = useState<string | undefined>();
  const [thumbPhoto, setThumbPhoto] = useState<string | undefined>();
  const [witnessName, setWitnessName] = useState(user.role === 'nurse' || user.role === 'front_desk' ? user.fullName : '');
  const [witnessRole, setWitnessRole] = useState(user.role === 'nurse' ? 'Nurse' : user.role === 'front_desk' ? 'Front Desk' : '');
  const [witnessSignature, setWitnessSignature] = useState<string | undefined>();
  const [doctorName, setDoctorName] = useState(initialPatient?.treatingDoctor || (user.role === 'doctor' ? user.fullName : ''));
  const [doctorSignature, setDoctorSignature] = useState<string | undefined>();
  const [includeEnglishCopy, setIncludeEnglishCopy] = useState(consentLang !== 'en');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState<ConsentRecord | null>(null);

  const d = useDict(consentLang);
  const patient = patients.find((p) => p.id === patientId);
  const template = activeTemplates.find((t) => t.id === templateId);
  const requiresGuardian = !!(patient && (patient.isMinor || patient.age < 18 || patient.hasIncapacity));
  const isSiteMarkingTpl = template?.isOtChecklistItem === 'site_marking';
  const isDisclosureTpl = template?.code === 'TPL-15';

  const handlePatientChange = (id: string) => {
    setPatientId(id);
    const p = patients.find((x) => x.id === id);
    if (p) {
      setConsentLang(p.preferredLanguage);
      setIncludeEnglishCopy(p.preferredLanguage !== 'en');
      setDoctorName(p.treatingDoctor || doctorName);
      setGuardian((prev) => ({
        ...prev,
        name: p.nomineeName || prev.name,
        relationship: p.nomineeRelationship || prev.relationship,
      }));
      setRecipients([{ name: p.nomineeName || '', relationship: p.nomineeRelationship || '' }]);
    }
    setPurposeMap({});
    setNoticeAck(false);
  };

  const handleTemplateChange = (id: string) => {
    setTemplateId(id);
    setPurposeMap({}); // Never pre-ticked!
    setNoticeAck(false);
    setAffirmativeTick(false);
  };

  const handleReadAloud = () => {
    if (!template) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    const text = [
      d.wizard.noticeHeading,
      d.wizard.noticeIntro,
      tLoc(template.title, consentLang),
      ...template.sections.map((s) => `${tLoc(s.heading, consentLang)}. ${tLoc(s.body, consentLang)}`),
      `${d.wizard.noticeDpo}: ${settings.dpoName}, ${settings.dpoPhone}, ${settings.dpoEmail}`,
    ].join('. ');
    const ok = speakText(text, consentLang);
    setIsSpeaking(ok);
  };

  const handleThumbUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setThumbPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (!patient || !template) return d.wizard.validationPatientTemplate;
    }
    if (targetStep === 2) {
      if (!noticeAck) return d.wizard.noticeAckRequired;
    }
    if (targetStep === 3 && template) {
      const missingEssential = template.purposes.some((p) => p.essential && !purposeMap[p.key]);
      if (missingEssential) return d.wizard.validationEssential;
      if (isSiteMarkingTpl && (!siteMarkingConfirmed || !siteMarkingLocation.trim())) {
        return d.wizard.validationSiteMarking;
      }
    }
    if (targetStep === 4 && template) {
      if (requiresGuardian) {
        if (!guardian.name.trim() || !guardian.relationship.trim() || guardian.idLast4.length < 4 || !guardian.declarationConfirmed) {
          return d.wizard.validationGuardian;
        }
      }
      if (!affirmativeTick) return d.wizard.validationAffirmative;
      if (!patientSignature && !thumbPhoto) return d.wizard.validationSignature;
      if ((template.requiresWitnessSignature || assistedConsent) && (!witnessName.trim() || !witnessSignature)) {
        return d.wizard.validationWitness;
      }
      if (template.requiresDoctorSignature && (!doctorName.trim() || !doctorSignature)) {
        return d.wizard.validationDoctor;
      }
    }
    return null;
  };

  const goNext = () => {
    stopSpeaking();
    setIsSpeaking(false);
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setStep((s) => Math.min(5, s + 1));
  };

  const handleFinalize = async () => {
    if (!patient || !template) return;
    setError('');
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const purposeChoices: PurposeChoiceState[] = template.purposes.map((p) => {
        const disabledForMinor = patient.isMinor && p.key === 'communication';
        return {
          key: p.key,
          essential: p.essential,
          granted: disabledForMinor ? false : !!purposeMap[p.key],
        };
      });

      const rec: ConsentRecord = {
        id: generateId('con'),
        verificationId: generateVerificationId(),
        patientId: patient.id,
        patientUhid: patient.uhid,
        patientName: patient.name,
        patientType: patient.patientType,
        templateId: template.id,
        templateCode: template.code,
        templateVersion: template.version,
        templateTitleSnapshot: template.title,
        templateSectionsSnapshot: template.sections,
        templatePurposesSnapshot: template.purposes,
        legalReviewSnapshot: template.legalReviewStatus,
        language: consentLang,
        status: 'signed',
        noticeAcknowledgedAt: now,
        noticeAcknowledgedBy: requiresGuardian ? guardian.name : patient.name,
        purposeChoices,
        disclosureRecipients: isDisclosureTpl
          ? recipients.filter((r) => r.name.trim())
          : undefined,
        affirmativeTick: true,
        assistedConsent,
        assistedWitnessStatement: assistedConsent ? d.wizard.assistedWitnessStatement : undefined,
        guardian: requiresGuardian ? guardian : undefined,
        patientSignature,
        thumbImpressionPhoto: thumbPhoto,
        witnessName: witnessName || undefined,
        witnessRole: witnessRole || undefined,
        witnessSignature,
        doctorName: doctorName || undefined,
        doctorSignature,
        siteMarkingConfirmed: isSiteMarkingTpl ? siteMarkingConfirmed : undefined,
        siteMarkingLocation: isSiteMarkingTpl ? siteMarkingLocation : undefined,
        capturedByUserId: user.id,
        capturedByName: user.fullName,
        deviceId: settings.deviceId,
        signedAt: now,
        reviewDueAt: new Date(Date.now() + template.retentionDays * 86400000).toISOString(),
        createdAt: now,
        updatedAt: now,
      };

      const saved = await repo.saveConsent(rec, 'consent_given');
      setSavedRecord(saved);
      await onSaved(saved);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save consent');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async (bilingual: boolean) => {
    if (!savedRecord || !patient) return;
    const blob = await generateConsentPdfBlob(
      [savedRecord],
      { [patient.id]: patient },
      settings,
      consentLang,
      bilingual
    );
    downloadBlob(blob, `${savedRecord.verificationId}-${consentLang}${bilingual ? '-en' : ''}.pdf`);
    await repo.appendAudit('print', 'consent', savedRecord.id, `Downloaded PDF ${savedRecord.verificationId}`);
  };

  const steps = [d.wizard.step1, d.wizard.step2, d.wizard.step3, d.wizard.step4, d.wizard.step5];

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{d.wizard.title}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {d.common.legalReviewLabel}:{' '}
            <span className={template?.legalReviewStatus === 'approved' ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
              {template?.legalReviewStatus === 'approved' ? d.common.legalApproved : d.common.legalPending}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher value={consentLang} onChange={(l) => { setConsentLang(l); setIncludeEnglishCopy(l !== 'en'); }} compact />
          <button type="button" onClick={() => { stopSpeaking(); onCancel(); }} className={btnSecondaryCls}>
            {d.common.close}
          </button>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
        {steps.map((label, i) => {
          const num = i + 1;
          const active = step === num;
          const done = step > num || !!savedRecord;
          return (
            <div
              key={num}
              className={`rounded-xl px-2 py-2 text-center text-[11px] font-semibold transition-colors ${
                active
                  ? 'bg-hlg-blue text-white'
                  : done
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span className="block font-bold">{num}</span>
              <span className="hidden sm:block truncate">{label}</span>
            </div>
          );
        })}
      </div>

      {/* Main Step Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <Field label={d.wizard.selectPatient} required>
              <select
                className={inputCls}
                value={patientId}
                onChange={(e) => handlePatientChange(e.target.value)}
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.uhid} — {p.name} ({p.patientType}{p.isMinor ? ' · Minor' : ''}{p.hasIncapacity ? ' · Incapacity' : ''})
                  </option>
                ))}
              </select>
            </Field>
            <Field label={d.wizard.selectTemplate} required>
              <select
                className={inputCls}
                value={templateId}
                onChange={(e) => handleTemplateChange(e.target.value)}
              >
                {activeTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code} (v{t.version}) — {tLoc(t.title, consentLang)}
                  </option>
                ))}
              </select>
            </Field>
            {template && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 text-sm text-slate-700 dark:text-slate-200">
                <div className="font-bold text-hlg-blue dark:text-blue-300">{tLoc(template.title, consentLang)}</div>
                <div className="text-xs mt-1">{tLoc(template.shortDesc, consentLang)}</div>
                <div className="text-[11px] text-slate-500 mt-2">
                  {d.common.version}: {template.version} · {d.common.effectiveDate}: {template.effectiveDate} · {d.templates.retentionDays}: {template.retentionDays} {d.common.days}
                </div>
              </div>
            )}
            {requiresGuardian && patient && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs text-amber-900 dark:text-amber-200 font-medium">
                {d.wizard.guardianNotice}
              </div>
            )}
          </div>
        )}

        {step === 2 && template && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-hlg-blue dark:text-blue-300">{d.wizard.noticeHeading}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{d.wizard.noticeIntro}</p>
              </div>
              <button
                type="button"
                onClick={handleReadAloud}
                className={btnSecondaryCls}
              >
                {isSpeaking ? <VolumeX className="h-4 w-4 text-hlg-red" /> : <Volume2 className="h-4 w-4 text-hlg-blue" />}
                {isSpeaking ? d.common.stopReading : d.common.readAloud}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3 text-sm text-slate-800 dark:text-slate-100">
              {template.sections.map((s) => (
                <div key={s.id}>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">{tLoc(s.heading, consentLang)}</h3>
                  <p className="mt-0.5 leading-relaxed text-slate-700 dark:text-slate-300">{tLoc(s.body, consentLang)}</p>
                </div>
              ))}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="font-bold block text-slate-900 dark:text-slate-100">{d.wizard.noticeWithdraw}</span>
                  <span className="text-slate-600 dark:text-slate-300">Ask Registration Desk, Nurse, or DPO anytime. Withdrawal is one tap and free.</span>
                </div>
                <div>
                  <span className="font-bold block text-slate-900 dark:text-slate-100">{d.wizard.noticeDpo}</span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {settings.dpoName} · {settings.dpoPhone} · {settings.dpoEmail}
                  </span>
                </div>
                <div>
                  <span className="font-bold block text-slate-900 dark:text-slate-100">{d.wizard.noticeComplaint}</span>
                  <span className="text-slate-600 dark:text-slate-300">
                    Data Protection Board of India ({settings.dpbWebsite})
                  </span>
                </div>
                <div>
                  <span className="font-bold block text-slate-900 dark:text-slate-100">{d.common.legalReviewLabel}</span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {template.legalReviewStatus === 'approved' ? d.common.legalApproved : d.common.legalPending}
                  </span>
                </div>
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-hlg-blue/40 bg-hlg-blue-light/60 dark:bg-blue-950/30 p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={noticeAck}
                onChange={(e) => setNoticeAck(e.target.checked)}
                className="mt-0.5 h-5 w-5 accent-hlg-blue shrink-0"
              />
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {d.wizard.noticeAckCheckbox}
              </span>
            </label>
          </div>
        )}

        {step === 3 && template && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{d.wizard.granularHeading}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{d.wizard.granularSub}</p>
            </div>

            <div className="space-y-3">
              {template.purposes.map((pu) => {
                const blockedMinor = !!(patient?.isMinor && pu.key === 'communication');
                const checked = !blockedMinor && !!purposeMap[pu.key];
                return (
                  <label
                    key={pu.key}
                    className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
                      blockedMinor
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 opacity-70 cursor-not-allowed'
                        : checked
                        ? 'border-hlg-blue bg-hlg-blue-light/50 dark:bg-blue-950/30 cursor-pointer'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={blockedMinor}
                      checked={checked}
                      onChange={(e) => setPurposeMap((prev) => ({ ...prev, [pu.key]: e.target.checked }))}
                      className="mt-1 h-5 w-5 accent-hlg-blue shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {tLoc(pu.label, consentLang)}
                        </span>
                        <span
                          className={`text-[11px] font-semibold ${
                            pu.essential ? 'text-hlg-blue dark:text-blue-300' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          · {pu.essential ? d.wizard.essentialBadge : d.wizard.optionalBadge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {tLoc(pu.description, consentLang)}
                      </p>
                      {blockedMinor && (
                        <p className="text-xs font-semibold text-hlg-red mt-1">{d.wizard.minorNoMarketing}</p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>

            {isSiteMarkingTpl && (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 space-y-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={siteMarkingConfirmed}
                    onChange={(e) => setSiteMarkingConfirmed(e.target.checked)}
                    className="mt-0.5 h-5 w-5 accent-emerald-700"
                  />
                  <span className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                    {d.wizard.siteMarkingLabel}
                  </span>
                </label>
                <Field label={d.wizard.siteMarkingLocation} required>
                  <input
                    className={inputCls}
                    value={siteMarkingLocation}
                    onChange={(e) => setSiteMarkingLocation(e.target.value)}
                    placeholder="e.g. Right Knee"
                  />
                </Field>
              </div>
            )}

            {isDisclosureTpl && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{d.wizard.disclosureHeading}</h3>
                  <button
                    type="button"
                    onClick={() => setRecipients((prev) => [...prev, { name: '', relationship: '' }])}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-hlg-blue dark:text-blue-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {d.wizard.addRecipient}
                  </button>
                </div>
                {recipients.map((r, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      className={`${inputCls} sm:col-span-5`}
                      placeholder={d.wizard.recipientName}
                      value={r.name}
                      onChange={(e) => {
                        const next = [...recipients];
                        next[idx] = { ...r, name: e.target.value };
                        setRecipients(next);
                      }}
                    />
                    <input
                      className={`${inputCls} sm:col-span-4`}
                      placeholder={d.wizard.recipientRelation}
                      value={r.relationship}
                      onChange={(e) => {
                        const next = [...recipients];
                        next[idx] = { ...r, relationship: e.target.value };
                        setRecipients(next);
                      }}
                    />
                    <div className="sm:col-span-3 flex items-center gap-1">
                      <input
                        className={inputCls}
                        placeholder="Phone"
                        value={r.phone || ''}
                        onChange={(e) => {
                          const next = [...recipients];
                          next[idx] = { ...r, phone: e.target.value };
                          setRecipients(next);
                        }}
                      />
                      {recipients.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setRecipients((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-2 text-hlg-red"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 4 && template && (
          <div className="space-y-5">
            {requiresGuardian && (
              <div className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-3">
                <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">{d.wizard.guardianHeading}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label={d.wizard.guardianName} required>
                    <input className={inputCls} value={guardian.name} onChange={(e) => setGuardian({ ...guardian, name: e.target.value })} />
                  </Field>
                  <Field label={d.wizard.guardianRelation} required>
                    <input className={inputCls} value={guardian.relationship} onChange={(e) => setGuardian({ ...guardian, relationship: e.target.value })} />
                  </Field>
                  <Field label={d.wizard.guardianIdType} required>
                    <select className={inputCls} value={guardian.idType} onChange={(e) => setGuardian({ ...guardian, idType: e.target.value as GuardianDetails['idType'] })}>
                      <option value="Aadhaar">Aadhaar</option>
                      <option value="PAN">PAN</option>
                      <option value="Passport">Passport</option>
                      <option value="VoterID">Voter ID</option>
                      <option value="DrivingLicence">Driving Licence</option>
                    </select>
                  </Field>
                  <Field label={d.wizard.guardianIdLast4} required>
                    <input
                      className={inputCls}
                      maxLength={4}
                      value={guardian.idLast4}
                      onChange={(e) => setGuardian({ ...guardian, idLast4: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                      placeholder="1234"
                    />
                  </Field>
                </div>
                <label className="flex items-start gap-2.5 text-xs font-semibold text-amber-900 dark:text-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guardian.declarationConfirmed}
                    onChange={(e) => setGuardian({ ...guardian, declarationConfirmed: e.target.checked })}
                    className="mt-0.5 h-4 w-4 accent-amber-700"
                  />
                  {d.wizard.guardianDeclaration}
                </label>
              </div>
            )}

            <label className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={assistedConsent}
                onChange={(e) => setAssistedConsent(e.target.checked)}
                className="mt-0.5 h-5 w-5 accent-hlg-blue shrink-0"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300">
                <span className="font-bold block text-slate-900 dark:text-slate-100">{d.wizard.assistedMode}</span>
                {assistedConsent && <span className="block mt-1 italic">{d.wizard.assistedWitnessStatement}</span>}
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-hlg-blue/50 bg-hlg-blue-light/50 dark:bg-blue-950/30 p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={affirmativeTick}
                onChange={(e) => setAffirmativeTick(e.target.checked)}
                className="mt-0.5 h-5 w-5 accent-hlg-blue shrink-0"
              />
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {d.wizard.affirmativeLabel}
              </span>
            </label>

            <SignaturePad
              label={requiresGuardian ? d.wizard.guardianSignature : d.wizard.patientSignature}
              placeholder={d.wizard.signHere}
              clearLabel={d.common.clear}
              redoLabel={d.common.redo}
              value={patientSignature}
              onChange={setPatientSignature}
            />

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                {d.wizard.thumbImpression}
              </span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleThumbUpload(f);
                }}
                className="text-xs text-slate-600 dark:text-slate-400"
              />
              {thumbPhoto && (
                <img src={thumbPhoto} alt="Thumb impression" className="h-16 rounded border border-slate-200 mt-1" />
              )}
            </div>

            {(template.requiresWitnessSignature || assistedConsent) && (
              <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label={d.wizard.witnessName} required>
                    <input className={inputCls} value={witnessName} onChange={(e) => setWitnessName(e.target.value)} />
                  </Field>
                  <Field label={d.wizard.witnessRole}>
                    <input className={inputCls} value={witnessRole} onChange={(e) => setWitnessRole(e.target.value)} />
                  </Field>
                </div>
                <SignaturePad
                  label={d.wizard.witnessSignature}
                  placeholder={d.wizard.signHere}
                  clearLabel={d.common.clear}
                  redoLabel={d.common.redo}
                  value={witnessSignature}
                  onChange={setWitnessSignature}
                />
              </div>
            )}

            {template.requiresDoctorSignature && (
              <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
                <Field label={d.wizard.doctorName} required>
                  <input className={inputCls} value={doctorName} onChange={(e) => setDoctorName(e.target.value)} />
                </Field>
                <SignaturePad
                  label={d.wizard.doctorSignature}
                  placeholder={d.wizard.signHere}
                  clearLabel={d.common.clear}
                  redoLabel={d.common.redo}
                  value={doctorSignature}
                  onChange={setDoctorSignature}
                />
              </div>
            )}
          </div>
        )}

        {step === 5 && patient && template && (
          <div className="space-y-4">
            {savedRecord ? (
              <div className="text-center py-4 space-y-4">
                <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{d.wizard.consentSaved}</h2>
                  <p className="mt-1 text-xs font-mono text-hlg-blue dark:text-blue-300">
                    {d.consents.verificationId}: {savedRecord.verificationId}
                  </p>
                  <p className="mt-1 text-[11px] font-mono text-slate-500 break-all px-4">
                    SHA-256: {savedRecord.sha256Hash}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button type="button" onClick={() => handleDownloadPdf(false)} className={btnPrimaryCls}>
                    <Download className="h-4 w-4" />
                    {d.consents.downloadPdf} ({consentLang.toUpperCase()})
                  </button>
                  {consentLang !== 'en' && (
                    <button type="button" onClick={() => handleDownloadPdf(true)} className={btnSecondaryCls}>
                      <Download className="h-4 w-4" />
                      {d.consents.downloadBilingual}
                    </button>
                  )}
                  <button type="button" onClick={onCancel} className={btnSecondaryCls}>
                    {d.common.done}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <FileCheck2 className="h-5 w-5 text-hlg-blue" />
                  {d.wizard.reviewHeading}
                </h2>
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div><span className="text-xs text-slate-500 block">{d.patients.name}</span><span className="font-bold">{patient.name} ({patient.uhid})</span></div>
                  <div><span className="text-xs text-slate-500 block">{d.consents.templateUsed}</span><span className="font-bold">{template.code} v{template.version} · {tLoc(template.title, consentLang)}</span></div>
                  <div><span className="text-xs text-slate-500 block">{d.wizard.consentLanguage}</span><span className="font-bold uppercase">{consentLang}</span></div>
                  <div><span className="text-xs text-slate-500 block">{d.wizard.granularHeading}</span>
                    <span className="text-xs">{template.purposes.filter((p) => purposeMap[p.key]).map((p) => tLoc(p.label, consentLang)).join(', ') || '—'}</span>
                  </div>
                </div>
                {consentLang !== 'en' && (
                  <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={includeEnglishCopy}
                      onChange={(e) => setIncludeEnglishCopy(e.target.checked)}
                      className="h-4 w-4 accent-hlg-blue"
                    />
                    {d.wizard.englishSideBySide}
                  </label>
                )}
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-hlg-blue" />
                  SHA-256 tamper-evident hash + QR verification ID generated on save.
                </div>
              </>
            )}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-hlg-red/30 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-sm font-medium text-hlg-red dark:text-red-300">
            {error}
          </div>
        )}

        {!savedRecord && (
          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
            {step > 1 ? (
              <button type="button" onClick={() => { setError(''); setStep((s) => s - 1); }} className={btnSecondaryCls}>
                <ArrowLeft className="h-4 w-4" />
                {d.common.back}
              </button>
            ) : (
              <span />
            )}
            {step < 5 ? (
              <button type="button" onClick={goNext} className={btnPrimaryCls}>
                {d.common.next}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" disabled={saving} onClick={handleFinalize} className={btnPrimaryCls}>
                <CheckCircle2 className="h-4 w-4" />
                {saving ? d.common.loading : d.wizard.saveAndGeneratePdf}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
