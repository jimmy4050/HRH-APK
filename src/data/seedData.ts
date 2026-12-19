import {
  BreachIncident,
  ConsentRecord,
  HospitalSettings,
  Patient,
  RightsRequest,
  UserRole,
} from '../types';
import { DEFAULT_TEMPLATES } from './defaultTemplates';
import { canonicalJson, generateVerificationId, randomHex, sha256Hex } from '../services/crypto';

export const DEFAULT_LOGO_PATH = '/hospital-logo.jpg';

export function getDefaultSettings(deviceId?: string): HospitalSettings {
  return {
    id: 'default',
    hospitalName: 'Haria L G Rotary Hospital',
    tagline: 'We Care',
    address: 'Plot No. 201, GIDC Industrial Estate, Vapi, Gujarat 396195, India (Edit in Settings)',
    phone: '+91 260 2420000',
    email: 'info@hlghospital.example',
    registrationNumber: 'GJ-VAPI-DEMO-0001',
    website: 'https://hlghospital.example',
    logoDataUrl: DEFAULT_LOGO_PATH,
    dpoName: 'Dr. Ramesh Nair (Demo DPO)',
    dpoPhone: '+91 260 2420010',
    dpoEmail: 'dpo@hlghospital.example',
    grievanceOfficerName: 'Ms. Meera Joshi (Demo Grievance Officer)',
    grievanceOfficerPhone: '+91 260 2420011',
    grievanceOfficerEmail: 'grievance@hlghospital.example',
    dpbWebsite: 'https://www.meity.gov.in',
    defaultLanguage: 'en',
    syncServerUrl: '',
    supabaseUrl: '',
    supabaseAnonKey: '',
    supabaseSyncEnabled: false,
    lastBackupAt: new Date(Date.now() - 9 * 86400000).toISOString(), // 9 days ago so reminder shows
    deviceId: deviceId || `DEV-${randomHex(4).toUpperCase()}`,
    onboardingCompleted: false,
    updatedAt: new Date().toISOString(),
  };
}

export interface DemoUserSeed {
  username: string;
  fullName: string;
  role: UserRole;
  department: string;
  pin: string;
}

export const DEMO_USERS: DemoUserSeed[] = [
  { username: 'admin', fullName: 'Vikram Patel (Demo Admin)', role: 'admin', department: 'Administration', pin: '1234' },
  { username: 'desk', fullName: 'Priya Desai (Demo Desk)', role: 'front_desk', department: 'Registration', pin: '1234' },
  { username: 'nurse', fullName: 'Anjali Shah (Demo Nurse)', role: 'nurse', department: 'OT / Ward', pin: '1234' },
  { username: 'doctor', fullName: 'Dr. Karan Mehta (Demo Surgeon)', role: 'doctor', department: 'Orthopaedics', pin: '1234' },
  { username: 'dpo', fullName: 'Ramesh Nair (Demo DPO)', role: 'dpo', department: 'Compliance', pin: '1234' },
  { username: 'mrd', fullName: 'Sunita Parmar (Demo MRD)', role: 'medical_records', department: 'Medical Records', pin: '1234' },
];

export function buildDemoPatients(): Patient[] {
  const now = new Date();
  const inHours = (h: number) => new Date(now.getTime() + h * 3600000).toISOString();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString().slice(0, 10);

  return [
    {
      id: 'pat_demo_1',
      uhid: 'HLG-2026-1001',
      name: 'Maheshbhai K. Solanki (Demo)',
      dob: '1972-04-14',
      age: 54,
      sex: 'M',
      mobile: '9825011101',
      alternateContact: '9825011102',
      address: 'GIDC Colony, Vapi, Gujarat (Fictional)',
      patientType: 'OT',
      wardBed: 'Surgical Ward / Bed 204',
      treatingDoctor: 'Dr. Karan Mehta',
      department: 'Orthopaedics',
      admissionDate: daysAgo(1),
      plannedProcedure: 'Right Total Knee Replacement',
      otDate: inHours(10), // Within 24h alert!
      hasInsurance: true,
      insuranceScheme: 'PMJAY / Demo TPA',
      preferredLanguage: 'gu',
      isMinor: false,
      hasIncapacity: false,
      nomineeName: 'Bhavnaben Solanki',
      nomineeRelationship: 'Spouse',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(1),
      createdBy: 'desk',
    },
    {
      id: 'pat_demo_2',
      uhid: 'HLG-2026-1002',
      name: 'Aarav Sharma (Demo Minor)',
      dob: '2016-09-02',
      age: 10,
      sex: 'M',
      mobile: '9898022201',
      address: 'Chanod Road, Vapi (Fictional)',
      patientType: 'OT',
      wardBed: 'Paediatric Ward / Bed 105',
      treatingDoctor: 'Dr. Neha Kulkarni',
      department: 'Paediatrics',
      admissionDate: daysAgo(0),
      plannedProcedure: 'Tonsillectomy',
      otDate: inHours(38),
      hasInsurance: true,
      insuranceScheme: 'Star Health (Demo)',
      preferredLanguage: 'hi',
      isMinor: true,
      hasIncapacity: false,
      nomineeName: 'Rajesh Sharma',
      nomineeRelationship: 'Father',
      createdAt: daysAgo(1),
      updatedAt: daysAgo(0),
      createdBy: 'desk',
    },
    {
      id: 'pat_demo_3',
      uhid: 'HLG-2026-1003',
      name: 'Rekhaben R. Patel (Demo)',
      dob: '1985-11-20',
      age: 41,
      sex: 'F',
      mobile: '9824033301',
      address: 'Chala, Vapi, Gujarat (Fictional)',
      patientType: 'IP',
      wardBed: 'General Female / Bed 312',
      treatingDoctor: 'Dr. Sanjay Verma',
      department: 'Internal Medicine',
      admissionDate: daysAgo(2),
      hasInsurance: false,
      preferredLanguage: 'gu',
      isMinor: false,
      hasIncapacity: false,
      nomineeName: 'Rameshbhai Patel',
      nomineeRelationship: 'Spouse',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
      createdBy: 'desk',
    },
    {
      id: 'pat_demo_4',
      uhid: 'HLG-2026-1004',
      name: 'John Mathew (Demo)',
      dob: '1965-03-11',
      age: 61,
      sex: 'M',
      mobile: '9727044401',
      address: 'Gunjan Area, Vapi (Fictional)',
      patientType: 'OP',
      wardBed: '',
      treatingDoctor: 'Dr. Sanjay Verma',
      department: 'Cardiology',
      hasInsurance: true,
      insuranceScheme: 'New India Assurance (Demo)',
      preferredLanguage: 'en',
      isMinor: false,
      hasIncapacity: false,
      nomineeName: 'Mary Mathew',
      nomineeRelationship: 'Spouse',
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
      createdBy: 'desk',
    },
    {
      id: 'pat_demo_5',
      uhid: 'HLG-2026-1005',
      name: 'Savitri Devi Yadav (Demo)',
      dob: '1948-01-19',
      age: 78,
      sex: 'F',
      mobile: '9909055501',
      address: 'Silvassa Road, Vapi (Fictional)',
      patientType: 'Emergency',
      wardBed: 'ICU / Bed 04',
      treatingDoctor: 'Dr. Karan Mehta',
      department: 'Emergency',
      admissionDate: daysAgo(0),
      plannedProcedure: 'Emergency Stabilization',
      hasInsurance: false,
      preferredLanguage: 'hi',
      isMinor: false,
      hasIncapacity: true,
      nomineeName: 'Suresh Yadav',
      nomineeRelationship: 'Son',
      createdAt: daysAgo(0),
      updatedAt: daysAgo(0),
      createdBy: 'doctor',
    },
    {
      id: 'pat_demo_6',
      uhid: 'HLG-2026-1006',
      name: 'Farida Bano Shaikh (Demo)',
      dob: '1991-07-08',
      age: 35,
      sex: 'F',
      mobile: '9825066601',
      address: 'Dungra, Vapi (Fictional)',
      patientType: 'OT',
      wardBed: 'Maternity / Bed 402',
      treatingDoctor: 'Dr. Neha Kulkarni',
      department: 'Obstetrics',
      admissionDate: daysAgo(1),
      plannedProcedure: 'Laparoscopic Cholecystectomy',
      otDate: inHours(18),
      hasInsurance: true,
      insuranceScheme: 'PMJAY (Demo)',
      preferredLanguage: 'hi',
      isMinor: false,
      hasIncapacity: false,
      nomineeName: 'Imran Shaikh',
      nomineeRelationship: 'Spouse',
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
      createdBy: 'desk',
    },
  ];
}

function makeFakeSignatureDataUrl(label: string): string {
  const safe = label.replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="90" viewBox="0 0 320 90">
    <path d="M22 62 C55 20, 75 72, 110 42 C135 20, 155 68, 195 45 C225 28, 255 58, 292 48" fill="none" stroke="#1F2A7C" stroke-width="2.5" stroke-linecap="round"/>
    <text x="20" y="82" font-family="sans-serif" font-size="10" fill="#64748b">Demo Signature – ${safe}</text>
  </svg>`;
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}

export async function computeConsentHash(record: ConsentRecord): Promise<string> {
  const payload = {
    verificationId: record.verificationId,
    patientUhid: record.patientUhid,
    patientName: record.patientName,
    templateId: record.templateId,
    templateVersion: record.templateVersion,
    language: record.language,
    purposeChoices: record.purposeChoices.map((p) => ({
      key: p.key,
      granted: p.granted,
      essential: p.essential,
      withdrawnAt: p.withdrawnAt || null,
    })),
    guardian: record.guardian || null,
    assistedConsent: record.assistedConsent,
    signedAt: record.signedAt || null,
    deviceId: record.deviceId,
    patientSignature: record.patientSignature || null,
    thumbImpressionPhoto: record.thumbImpressionPhoto || null,
    witnessSignature: record.witnessSignature || null,
    doctorSignature: record.doctorSignature || null,
    status: record.status,
  };
  return sha256Hex(canonicalJson(payload));
}

export async function buildDemoConsents(deviceId: string): Promise<ConsentRecord[]> {
  const now = new Date();
  const todayIso = now.toISOString();
  const daysAgoIso = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
  const tpl = (id: string) => DEFAULT_TEMPLATES.find((t) => t.id === id)!;

  const c1Tpl = tpl('tpl-01');
  const c1: ConsentRecord = {
    id: 'con_demo_1',
    verificationId: generateVerificationId(),
    patientId: 'pat_demo_4',
    patientUhid: 'HLG-2026-1004',
    patientName: 'John Mathew (Demo)',
    patientType: 'OP',
    templateId: c1Tpl.id,
    templateCode: c1Tpl.code,
    templateVersion: c1Tpl.version,
    templateTitleSnapshot: c1Tpl.title,
    templateSectionsSnapshot: c1Tpl.sections,
    templatePurposesSnapshot: c1Tpl.purposes,
    legalReviewSnapshot: c1Tpl.legalReviewStatus,
    language: 'en',
    status: 'signed',
    noticeAcknowledgedAt: todayIso,
    noticeAcknowledgedBy: 'John Mathew (Demo)',
    purposeChoices: c1Tpl.purposes.map((p) => ({
      key: p.key,
      essential: p.essential,
      granted: p.key !== 'communication',
    })),
    affirmativeTick: true,
    assistedConsent: false,
    patientSignature: makeFakeSignatureDataUrl('John Mathew'),
    witnessName: 'Priya Desai',
    witnessRole: 'Front Desk',
    witnessSignature: makeFakeSignatureDataUrl('Priya Desai'),
    capturedByUserId: 'demo_desk',
    capturedByName: 'Priya Desai (Demo Desk)',
    deviceId,
    signedAt: todayIso,
    reviewDueAt: new Date(now.getTime() + c1Tpl.retentionDays * 86400000).toISOString(),
    createdAt: todayIso,
    updatedAt: todayIso,
  };
  c1.sha256Hash = await computeConsentHash(c1);

  const c2Tpl = tpl('tpl-05');
  const c2: ConsentRecord = {
    id: 'con_demo_2',
    verificationId: generateVerificationId(),
    patientId: 'pat_demo_1',
    patientUhid: 'HLG-2026-1001',
    patientName: 'Maheshbhai K. Solanki (Demo)',
    patientType: 'OT',
    templateId: c2Tpl.id,
    templateCode: c2Tpl.code,
    templateVersion: c2Tpl.version,
    templateTitleSnapshot: c2Tpl.title,
    templateSectionsSnapshot: c2Tpl.sections,
    templatePurposesSnapshot: c2Tpl.purposes,
    legalReviewSnapshot: c2Tpl.legalReviewStatus,
    language: 'gu',
    status: 'signed',
    noticeAcknowledgedAt: todayIso,
    noticeAcknowledgedBy: 'Maheshbhai K. Solanki',
    purposeChoices: c2Tpl.purposes.map((p) => ({
      key: p.key,
      essential: p.essential,
      granted: true,
    })),
    affirmativeTick: true,
    assistedConsent: false,
    patientSignature: makeFakeSignatureDataUrl('Maheshbhai Solanki'),
    witnessName: 'Anjali Shah',
    witnessRole: 'Nurse',
    witnessSignature: makeFakeSignatureDataUrl('Anjali Shah'),
    doctorName: 'Dr. Karan Mehta',
    doctorSignature: makeFakeSignatureDataUrl('Dr. Karan Mehta'),
    capturedByUserId: 'demo_nurse',
    capturedByName: 'Anjali Shah (Demo Nurse)',
    deviceId,
    signedAt: todayIso,
    reviewDueAt: new Date(now.getTime() + c2Tpl.retentionDays * 86400000).toISOString(),
    createdAt: todayIso,
    updatedAt: todayIso,
  };
  c2.sha256Hash = await computeConsentHash(c2);

  // Sample Emergency deferred consent
  const c3Tpl = tpl('tpl-17');
  const c3: ConsentRecord = {
    id: 'con_demo_3',
    verificationId: generateVerificationId(),
    patientId: 'pat_demo_5',
    patientUhid: 'HLG-2026-1005',
    patientName: 'Savitri Devi Yadav (Demo)',
    patientType: 'Emergency',
    templateId: c3Tpl.id,
    templateCode: c3Tpl.code,
    templateVersion: c3Tpl.version,
    templateTitleSnapshot: c3Tpl.title,
    templateSectionsSnapshot: c3Tpl.sections,
    templatePurposesSnapshot: c3Tpl.purposes,
    legalReviewSnapshot: c3Tpl.legalReviewStatus,
    language: 'hi',
    status: 'emergency_pending',
    purposeChoices: c3Tpl.purposes.map((p) => ({
      key: p.key,
      essential: p.essential,
      granted: true,
    })),
    affirmativeTick: false,
    assistedConsent: false,
    emergencyDetails: {
      reason: 'Acute respiratory distress requiring immediate stabilization and oxygen support.',
      startedAt: todayIso,
      doctorName: 'Dr. Karan Mehta',
      notes: 'Guardian en route; formal consent deferred until stabilized.',
    },
    capturedByUserId: 'demo_doctor',
    capturedByName: 'Dr. Karan Mehta (Demo Surgeon)',
    deviceId,
    createdAt: todayIso,
    updatedAt: todayIso,
  };
  c3.sha256Hash = await computeConsentHash(c3);

  // Sample withdrawn consent
  const c4Tpl = tpl('tpl-12');
  const c4: ConsentRecord = {
    id: 'con_demo_4',
    verificationId: generateVerificationId(),
    patientId: 'pat_demo_3',
    patientUhid: 'HLG-2026-1003',
    patientName: 'Rekhaben R. Patel (Demo)',
    patientType: 'IP',
    templateId: c4Tpl.id,
    templateCode: c4Tpl.code,
    templateVersion: c4Tpl.version,
    templateTitleSnapshot: c4Tpl.title,
    templateSectionsSnapshot: c4Tpl.sections,
    templatePurposesSnapshot: c4Tpl.purposes,
    legalReviewSnapshot: c4Tpl.legalReviewStatus,
    language: 'gu',
    status: 'withdrawn',
    noticeAcknowledgedAt: daysAgoIso(2),
    noticeAcknowledgedBy: 'Rekhaben R. Patel',
    purposeChoices: c4Tpl.purposes.map((p) => ({
      key: p.key,
      essential: p.essential,
      granted: false,
      withdrawnAt: todayIso,
      withdrawnReason: 'Prefers direct phone call only',
      withdrawnBy: 'Priya Desai (Demo Desk)',
    })),
    affirmativeTick: true,
    assistedConsent: false,
    patientSignature: makeFakeSignatureDataUrl('Rekhaben Patel'),
    capturedByUserId: 'demo_desk',
    capturedByName: 'Priya Desai (Demo Desk)',
    deviceId,
    signedAt: daysAgoIso(2),
    withdrawnAt: todayIso,
    withdrawnReason: 'Prefers direct phone call only',
    withdrawnBy: 'Priya Desai (Demo Desk)',
    reviewDueAt: daysAgoIso(5), // Due for retention review demo!
    createdAt: daysAgoIso(2),
    updatedAt: todayIso,
  };
  c4.sha256Hash = await computeConsentHash(c4);

  // Sample IP admission consent for Rekhaben
  const c5Tpl = tpl('tpl-03');
  const c5: ConsentRecord = {
    id: 'con_demo_5',
    verificationId: generateVerificationId(),
    patientId: 'pat_demo_3',
    patientUhid: 'HLG-2026-1003',
    patientName: 'Rekhaben R. Patel (Demo)',
    patientType: 'IP',
    templateId: c5Tpl.id,
    templateCode: c5Tpl.code,
    templateVersion: c5Tpl.version,
    templateTitleSnapshot: c5Tpl.title,
    templateSectionsSnapshot: c5Tpl.sections,
    templatePurposesSnapshot: c5Tpl.purposes,
    legalReviewSnapshot: c5Tpl.legalReviewStatus,
    language: 'gu',
    status: 'signed',
    noticeAcknowledgedAt: daysAgoIso(2),
    noticeAcknowledgedBy: 'Rekhaben R. Patel',
    purposeChoices: c5Tpl.purposes.map((p) => ({
      key: p.key,
      essential: p.essential,
      granted: true,
    })),
    affirmativeTick: true,
    assistedConsent: false,
    patientSignature: makeFakeSignatureDataUrl('Rekhaben Patel'),
    witnessName: 'Anjali Shah',
    witnessRole: 'Nurse',
    witnessSignature: makeFakeSignatureDataUrl('Anjali Shah'),
    capturedByUserId: 'demo_nurse',
    capturedByName: 'Anjali Shah (Demo Nurse)',
    deviceId,
    signedAt: daysAgoIso(2),
    reviewDueAt: new Date(now.getTime() + c5Tpl.retentionDays * 86400000).toISOString(),
    createdAt: daysAgoIso(2),
    updatedAt: daysAgoIso(2),
  };
  c5.sha256Hash = await computeConsentHash(c5);

  return [c1, c2, c3, c4, c5];
}

export function buildDemoRightsRequests(): RightsRequest[] {
  const daysOffset = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
  const now = new Date().toISOString();
  return [
    {
      id: 'req_demo_1',
      referenceNo: 'DPR-2026-001',
      patientId: 'pat_demo_3',
      patientUhid: 'HLG-2026-1003',
      requesterName: 'Rekhaben R. Patel (Demo)',
      contact: '9824033301',
      type: 'access',
      description: 'Requested digital copy of inpatient discharge and consent records.',
      requestDate: daysOffset(-18),
      dueDate: daysOffset(-3), // Overdue red alert!
      status: 'open',
      assignedOwner: 'Dr. Ramesh Nair (DPO)',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'req_demo_2',
      referenceNo: 'DPR-2026-002',
      patientId: 'pat_demo_4',
      patientUhid: 'HLG-2026-1004',
      requesterName: 'John Mathew (Demo)',
      contact: '9727044401',
      type: 'correction',
      description: 'Update alternate contact number and nominee spelling.',
      requestDate: daysOffset(-2),
      dueDate: daysOffset(12),
      status: 'in_progress',
      assignedOwner: 'Priya Desai',
      resolutionNotes: 'Verifying ID proof before updating record.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'req_demo_3',
      referenceNo: 'DPR-2026-003',
      patientId: 'pat_demo_1',
      patientUhid: 'HLG-2026-1001',
      requesterName: 'Maheshbhai K. Solanki (Demo)',
      contact: '9825011101',
      type: 'nomination',
      description: 'Confirmed spouse as nominee for DPDP rights.',
      requestDate: daysOffset(-10),
      dueDate: daysOffset(5),
      status: 'resolved',
      assignedOwner: 'Dr. Ramesh Nair (DPO)',
      resolutionNotes: 'Nomination recorded and verified.',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function buildDemoBreaches(): BreachIncident[] {
  const daysOffset = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
  const now = new Date().toISOString();
  return [
    {
      id: 'br_demo_1',
      referenceNo: 'BR-2026-001',
      incidentDate: daysOffset(-12),
      discoveredDate: daysOffset(-11),
      severity: 'low',
      description: 'Demo Drill: Printed OP consent summary briefly left unattended on registration counter before retrieval by nurse.',
      dataAffected: 'Patient name & UHID (1 demo sheet)',
      patientsAffectedCount: 1,
      actionsTaken: 'Retrieved within 3 minutes; staff refresher briefing completed; counter privacy tray installed.',
      dpbInformed: false,
      patientsInformed: true,
      patientsInformedDate: daysOffset(-11),
      status: 'closed',
      loggedBy: 'dpo',
      createdAt: now,
      updatedAt: now,
    },
  ];
}
