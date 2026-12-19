export type Language = 'en' | 'gu' | 'hi';

export type UserRole =
  | 'admin'
  | 'front_desk'
  | 'nurse'
  | 'doctor'
  | 'dpo'
  | 'medical_records';

export type PatientType = 'OP' | 'IP' | 'OT' | 'Emergency';

export type ConsentStatus =
  | 'pending'
  | 'signed'
  | 'withdrawn'
  | 'expired'
  | 'emergency_pending';

export type PurposeKey =
  | 'treatment'
  | 'billing'
  | 'insurance'
  | 'research'
  | 'photo_video'
  | 'communication';

export type LegalReviewStatus = 'pending' | 'approved';

export type LocalizedString = Record<Language, string>;

export interface HospitalSettings {
  id: 'default';
  hospitalName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  registrationNumber: string;
  website: string;
  logoDataUrl: string; // defaults to /hospital-logo.jpg
  dpoName: string;
  dpoPhone: string;
  dpoEmail: string;
  grievanceOfficerName: string;
  grievanceOfficerPhone: string;
  grievanceOfficerEmail: string;
  dpbWebsite: string;
  defaultLanguage: Language;
  syncServerUrl: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  supabaseSyncEnabled?: boolean;
  supabaseLastSyncAt?: string;
  lastBackupAt?: string;
  deviceId: string;
  onboardingCompleted: boolean;
  updatedAt: string;
}

export interface UserRecord {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  department: string;
  pinHash: string;
  salt: string;
  active: boolean;
  webAuthnCredentialId?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface Patient {
  id: string;
  uhid: string;
  name: string;
  dob: string; // YYYY-MM-DD
  age: number;
  sex: 'M' | 'F' | 'O';
  mobile: string; // sensitive
  alternateContact?: string; // sensitive
  address: string;
  patientType: PatientType;
  wardBed?: string;
  treatingDoctor: string;
  department: string;
  admissionDate?: string;
  plannedProcedure?: string;
  otDate?: string; // ISO date or datetime
  hasInsurance: boolean;
  insuranceScheme?: string; // TPA / PMJAY / Policy name
  preferredLanguage: Language;
  isMinor: boolean;
  hasIncapacity: boolean;
  nomineeName: string;
  nomineeRelationship: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface TemplateSection {
  id: string;
  heading: LocalizedString;
  body: LocalizedString;
}

export interface TemplatePurpose {
  key: PurposeKey;
  label: LocalizedString;
  description: LocalizedString;
  essential: boolean; // essential purposes are required for care; optional must never block treatment
}

export interface TemplateVersionEntry {
  version: string;
  effectiveDate: string;
  editedBy: string;
  changeNote: string;
  sections: TemplateSection[];
  purposes: TemplatePurpose[];
}

export interface ConsentTemplate {
  id: string;
  code: string; // e.g., TPL-01
  category: 'DPDP' | 'IP' | 'OP' | 'OT' | 'Clinical' | 'Optional' | 'Emergency' | 'Legal';
  version: string;
  effectiveDate: string;
  title: LocalizedString;
  shortDesc: LocalizedString;
  sections: TemplateSection[];
  purposes: TemplatePurpose[];
  mandatoryFor: PatientType[];
  retentionDays: number;
  legalReviewStatus: LegalReviewStatus;
  active: boolean;
  requiresDoctorSignature: boolean;
  requiresWitnessSignature: boolean;
  isOtChecklistItem?: 'surgical' | 'anaesthesia' | 'blood' | 'high_risk' | 'site_marking';
  versionHistory: TemplateVersionEntry[];
  updatedAt: string;
}

export interface PurposeChoiceState {
  key: PurposeKey;
  granted: boolean;
  essential: boolean;
  withdrawnAt?: string;
  withdrawnReason?: string;
  withdrawnBy?: string;
}

export interface GuardianDetails {
  name: string;
  relationship: string;
  idType: 'Aadhaar' | 'PAN' | 'Passport' | 'VoterID' | 'DrivingLicence';
  idLast4: string;
  declarationConfirmed: boolean;
}

export interface DisclosureRecipient {
  name: string;
  relationship: string;
  phone?: string;
}

export interface EmergencyDetails {
  reason: string;
  startedAt: string;
  doctorName: string;
  notes?: string;
}

export interface ConsentRecord {
  id: string;
  verificationId: string; // e.g. HLG-2026-XXXXXX
  patientId: string;
  patientUhid: string;
  patientName: string;
  patientType: PatientType;
  templateId: string;
  templateCode: string;
  templateVersion: string;
  templateTitleSnapshot: LocalizedString;
  templateSectionsSnapshot: TemplateSection[];
  templatePurposesSnapshot: TemplatePurpose[];
  legalReviewSnapshot: LegalReviewStatus;
  language: Language;
  status: ConsentStatus;
  noticeAcknowledgedAt?: string;
  noticeAcknowledgedBy?: string;
  purposeChoices: PurposeChoiceState[];
  disclosureRecipients?: DisclosureRecipient[];
  affirmativeTick: boolean;
  assistedConsent: boolean;
  assistedWitnessStatement?: string;
  guardian?: GuardianDetails;
  patientSignature?: string; // data URL PNG
  thumbImpressionPhoto?: string; // data URL
  witnessName?: string;
  witnessRole?: string;
  witnessSignature?: string;
  doctorName?: string;
  doctorSignature?: string;
  siteMarkingConfirmed?: boolean;
  siteMarkingLocation?: string;
  emergencyDetails?: EmergencyDetails;
  capturedByUserId: string;
  capturedByName: string;
  deviceId: string;
  signedAt?: string;
  expiresAt?: string;
  reviewDueAt?: string;
  retentionApprovedBy?: string;
  retentionApprovedAt?: string;
  withdrawnAt?: string;
  withdrawnReason?: string;
  withdrawnBy?: string;
  sha256Hash?: string;
  createdAt: string;
  updatedAt: string;
}

export type RightsRequestType =
  | 'access'
  | 'correction'
  | 'completion'
  | 'erasure'
  | 'grievance'
  | 'nomination';

export type RightsRequestStatus =
  | 'open'
  | 'in_progress'
  | 'resolved'
  | 'rejected';

export interface RightsRequest {
  id: string;
  referenceNo: string;
  patientId?: string;
  patientUhid?: string;
  requesterName: string;
  contact: string;
  type: RightsRequestType;
  description: string;
  requestDate: string;
  dueDate: string;
  status: RightsRequestStatus;
  assignedOwner: string;
  resolutionNotes?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BreachIncident {
  id: string;
  referenceNo: string;
  incidentDate: string;
  discoveredDate: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  dataAffected: string;
  patientsAffectedCount: number;
  actionsTaken: string;
  dpbInformed: boolean;
  dpbInformedDate?: string;
  patientsInformed: boolean;
  patientsInformedDate?: string;
  status: 'investigating' | 'contained' | 'reported' | 'closed';
  loggedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type AuditAction =
  | 'login'
  | 'logout'
  | 'login_failed'
  | 'view'
  | 'reveal_pii'
  | 'create'
  | 'edit'
  | 'print'
  | 'export'
  | 'share'
  | 'consent_given'
  | 'consent_withdrawn'
  | 'emergency_declared'
  | 'delete'
  | 'backup'
  | 'restore'
  | 'verify'
  | 'user_admin';

export interface AuditLogEntry {
  id: string;
  seq: number;
  timestamp: string;
  userId: string;
  username: string;
  userRole: UserRole | 'system';
  action: AuditAction;
  entityType: string;
  entityId?: string;
  summary: string;
  deviceId: string;
  prevHash: string;
  entryHash: string;
}

export interface AppPreferences {
  language: Language;
  darkMode: boolean;
  textSize: 'normal' | 'large' | 'xlarge';
}

export interface EncryptedEnvelope {
  v: 1;
  iv: string; // base64
  ct: string; // base64
}

export interface BackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  hospitalName: string;
  settings: HospitalSettings;
  users: UserRecord[];
  patients: Patient[];
  templates: ConsentTemplate[];
  consents: ConsentRecord[];
  rightsRequests: RightsRequest[];
  breaches: BreachIncident[];
  auditLogs: AuditLogEntry[];
}
