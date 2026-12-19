import { Language } from '../types';

/**
 * Single i18n dictionary for HLG Rotary Hospital – Consent Manager.
 * Edit text here to update English (en), Gujarati (gu), or Hindi (hi) across the entire app.
 * Note: Legal text flagged as "Reviewed by hospital legal: Pending" should be verified
 * by the hospital legal advisor before clinical rollout.
 */

export const LANGUAGE_LABELS: Record<Language, { native: string; english: string; code: string }> = {
  en: { native: 'English', english: 'English', code: 'EN' },
  gu: { native: 'ગુજરાતી', english: 'Gujarati', code: 'GU' },
  hi: { native: 'हिन्दी', english: 'Hindi', code: 'HI' },
};

export interface Dictionary {
  appName: string;
  hospitalName: string;
  tagline: string;
  nav: {
    home: string;
    patients: string;
    consents: string;
    requests: string;
    more: string;
  };
  common: {
    save: string;
    cancel: string;
    close: string;
    back: string;
    next: string;
    done: string;
    edit: string;
    delete: string;
    add: string;
    search: string;
    filter: string;
    all: string;
    print: string;
    download: string;
    share: string;
    exportCsv: string;
    importCsv: string;
    exportPdf: string;
    yes: string;
    no: string;
    required: string;
    optional: string;
    essential: string;
    confirm: string;
    loading: string;
    noData: string;
    reveal: string;
    hide: string;
    offline: string;
    online: string;
    installApp: string;
    installIosTitle: string;
    installIosBody: string;
    reset: string;
    clear: string;
    redo: string;
    status: string;
    date: string;
    actions: string;
    language: string;
    readAloud: string;
    stopReading: string;
    view: string;
    legalPending: string;
    legalApproved: string;
    legalReviewLabel: string;
    generatedFooter: string;
    dpoContact: string;
    version: string;
    effectiveDate: string;
    days: string;
    overdue: string;
    today: string;
    logout: string;
    lockNow: string;
    demoNote: string;
  };
  roles: {
    admin: string;
    front_desk: string;
    nurse: string;
    doctor: string;
    dpo: string;
    medical_records: string;
  };
  status: {
    pending: string;
    signed: string;
    withdrawn: string;
    expired: string;
    emergency_pending: string;
    open: string;
    in_progress: string;
    resolved: string;
    rejected: string;
    investigating: string;
    contained: string;
    reported: string;
    closed: string;
  };
  purposes: {
    treatment: string;
    billing: string;
    insurance: string;
    research: string;
    photo_video: string;
    communication: string;
  };
  patientTypes: {
    OP: string;
    IP: string;
    OT: string;
    Emergency: string;
  };
  onboarding: {
    title: string;
    subtitle: string;
    step1Title: string;
    step2Title: string;
    step3Title: string;
    chooseDefaultLang: string;
    createAdminTitle: string;
    createAdminHint: string;
    finishSetup: string;
    loadDemoData: string;
    loadDemoHint: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    username: string;
    pin: string;
    signIn: string;
    biometricUnlock: string;
    biometricSetup: string;
    invalidCredentials: string;
    inactiveUser: string;
    autoLockNotice: string;
    demoUsersHeading: string;
    fillDemo: string;
    pinMismatch: string;
    pinLengthError: string;
    sessionLocked: string;
  };
  dashboard: {
    welcome: string;
    todayPending: string;
    todaySigned: string;
    todayWithdrawn: string;
    openRequests: string;
    emergencyDeferred: string;
    dueForReview: string;
    otMissingAlerts: string;
    within24Hours: string;
    quickActions: string;
    newPatient: string;
    captureConsent: string;
    otChecklist: string;
    verifyDocument: string;
    backupReminderTitle: string;
    backupReminderBody: string;
    backupNow: string;
    allOtReady: string;
    noEmergencyPending: string;
    noDueForReview: string;
    recentConsents: string;
  };
  patients: {
    title: string;
    addPatient: string;
    editPatient: string;
    searchPlaceholder: string;
    uhid: string;
    name: string;
    dob: string;
    age: string;
    sex: string;
    male: string;
    female: string;
    other: string;
    mobile: string;
    alternateContact: string;
    address: string;
    patientType: string;
    wardBed: string;
    treatingDoctor: string;
    department: string;
    admissionDate: string;
    plannedProcedure: string;
    otDate: string;
    insurance: string;
    insuranceScheme: string;
    preferredLanguage: string;
    minorFlag: string;
    incapacityFlag: string;
    nomineeName: string;
    nomineeRelationship: string;
    profileTitle: string;
    consentTimeline: string;
    startConsent: string;
    bulkPrintAdmission: string;
    emergencyFlagBtn: string;
    childProtectionNote: string;
    csvImportSuccess: string;
    csvImportError: string;
    guardianRequiredTag: string;
    allWards: string;
  };
  ot: {
    title: string;
    subtitle: string;
    complete: string;
    incomplete: string;
    surgical: string;
    anaesthesia: string;
    blood: string;
    high_risk: string;
    site_marking: string;
    captureMissing: string;
    noOtCases: string;
    hoursLeft: string;
    overdueOt: string;
  };
  wizard: {
    title: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    selectPatient: string;
    selectTemplate: string;
    consentLanguage: string;
    noticeHeading: string;
    noticeIntro: string;
    noticeDataCollected: string;
    noticePurpose: string;
    noticeWithdraw: string;
    noticeRights: string;
    noticeDpo: string;
    noticeComplaint: string;
    noticeAckCheckbox: string;
    noticeAckRequired: string;
    openNoticeFirst: string;
    granularHeading: string;
    granularSub: string;
    essentialBadge: string;
    optionalBadge: string;
    minorNoMarketing: string;
    disclosureHeading: string;
    addRecipient: string;
    recipientName: string;
    recipientRelation: string;
    guardianHeading: string;
    guardianNotice: string;
    guardianName: string;
    guardianRelation: string;
    guardianIdType: string;
    guardianIdLast4: string;
    guardianDeclaration: string;
    affirmativeHeading: string;
    affirmativeLabel: string;
    assistedMode: string;
    assistedWitnessStatement: string;
    patientSignature: string;
    guardianSignature: string;
    thumbImpression: string;
    uploadThumbPhoto: string;
    witnessName: string;
    witnessRole: string;
    witnessSignature: string;
    doctorName: string;
    doctorSignature: string;
    siteMarkingLabel: string;
    siteMarkingLocation: string;
    signHere: string;
    reviewHeading: string;
    saveAndGeneratePdf: string;
    englishSideBySide: string;
    consentSaved: string;
    validationPatientTemplate: string;
    validationGuardian: string;
    validationAffirmative: string;
    validationSignature: string;
    validationWitness: string;
    validationDoctor: string;
    validationEssential: string;
    validationSiteMarking: string;
    emergencyHeading: string;
    emergencyReason: string;
    emergencyDoctor: string;
    emergencyConfirm: string;
    emergencySaved: string;
  };
  consents: {
    title: string;
    newConsent: string;
    otList: string;
    withdrawConsent: string;
    withdrawPurpose: string;
    withdrawReason: string;
    withdrawWarning: string;
    withdrawConfirm: string;
    withdrawnSuccess: string;
    verificationId: string;
    documentHash: string;
    verifyTitle: string;
    verifySubtitle: string;
    enterVerificationId: string;
    verifyBtn: string;
    verifyMatch: string;
    verifyMismatch: string;
    verifyNotFound: string;
    printPdf: string;
    downloadPdf: string;
    sharePdf: string;
    signedOn: string;
    capturedBy: string;
    templateUsed: string;
    tamperVerified: string;
    withdrawnStamp: string;
    downloadBilingual: string;
    noConsentsFound: string;
    dueForRetentionReview: string;
    approveDeletion: string;
    confirmDeleteMsg: string;
  };
  requests: {
    title: string;
    rightsTab: string;
    breachTab: string;
    retentionTab: string;
    newRequest: string;
    requestType: string;
    requesterName: string;
    contact: string;
    description: string;
    dueDate: string;
    assignedOwner: string;
    resolutionNotes: string;
    rejectionReason: string;
    types: {
      access: string;
      correction: string;
      completion: string;
      erasure: string;
      grievance: string;
      nomination: string;
    };
    newBreach: string;
    incidentDate: string;
    discoveredDate: string;
    severity: string;
    dataAffected: string;
    patientsCount: string;
    actionsTaken: string;
    dpbInformed: string;
    dpbInformedDate: string;
    patientsInformed: string;
    patientsInformedDate: string;
    noRequests: string;
    noBreaches: string;
  };
  more: {
    title: string;
    otList: string;
    verifyDoc: string;
    reports: string;
    auditTrail: string;
    templates: string;
    users: string;
    settings: string;
    backupRestore: string;
    help: string;
    appearance: string;
    darkMode: string;
    lightMode: string;
    textSize: string;
    textNormal: string;
    textLarge: string;
    textXLarge: string;
  };
  reports: {
    title: string;
    dateFrom: string;
    dateTo: string;
    byDepartment: string;
    byPatientType: string;
    byStaff: string;
    rightsSummary: string;
    withdrawalsSummary: string;
    auditExtract: string;
    breachSummary: string;
    total: string;
    signed: string;
    pending: string;
    withdrawn: string;
    complianceRate: string;
  };
  audit: {
    title: string;
    subtitle: string;
    verifyChain: string;
    chainValid: string;
    chainBroken: string;
    seq: string;
    timestamp: string;
    actor: string;
    action: string;
    summary: string;
    hash: string;
  };
  templates: {
    title: string;
    addTemplate: string;
    duplicate: string;
    editTemplate: string;
    versionHistory: string;
    mandatoryFor: string;
    retentionDays: string;
    sectionHeading: string;
    sectionBody: string;
    addSection: string;
    changeNote: string;
    legalStatus: string;
    markApproved: string;
    markPending: string;
  };
  users: {
    title: string;
    addUser: string;
    fullName: string;
    username: string;
    role: string;
    department: string;
    newPin: string;
    resetPin: string;
    active: string;
    disabled: string;
    toggleActive: string;
    pinUpdated: string;
  };
  settings: {
    title: string;
    hospitalProfile: string;
    address: string;
    phone: string;
    email: string;
    regNumber: string;
    website: string;
    dpoSection: string;
    dpoName: string;
    dpoPhone: string;
    dpoEmail: string;
    grievanceSection: string;
    grievanceName: string;
    grievancePhone: string;
    grievanceEmail: string;
    dpbWebsite: string;
    logoSection: string;
    uploadLogo: string;
    resetLogo: string;
    syncServerUrl: string;
    syncServerHint: string;
    savedSuccess: string;
    supabaseSection: string;
    supabaseHint: string;
    supabaseUrl: string;
    supabaseAnonKey: string;
    supabaseEnvDetected: string;
    supabaseEnableSync: string;
    supabaseTestConnection: string;
    supabasePush: string;
    supabasePull: string;
    supabaseLastSync: string;
    supabaseCopySql: string;
    supabaseDownloadSql: string;
    supabaseSqlCopied: string;
    supabaseAuthTitle: string;
    supabaseAuthHint: string;
    supabaseAuthEmail: string;
    supabaseAuthPassword: string;
    supabaseAuthSignIn: string;
    supabaseAuthSignOut: string;
    supabaseAuthSignedInAs: string;
    supabaseAuthNotSignedIn: string;
    supabaseAuthLoginToggle: string;
  };
  backup: {
    title: string;
    subtitle: string;
    lastBackup: string;
    never: string;
    passphrase: string;
    confirmPassphrase: string;
    exportBackup: string;
    restoreBackup: string;
    restoreWarning: string;
    backupSuccess: string;
    restoreSuccess: string;
    passphraseError: string;
    adminOnlyRestore: string;
  };
  help: {
    title: string;
    intro: string;
    steps: { title: string; body: string }[];
  };
}

export const DICT: Record<Language, Dictionary> = {
  en: {
    appName: 'HLG Rotary Hospital – Consent Manager',
    hospitalName: 'Haria L G Rotary Hospital',
    tagline: 'We Care',
    nav: {
      home: 'Home',
      patients: 'Patients',
      consents: 'Consents',
      requests: 'Requests',
      more: 'More',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      back: 'Back',
      next: 'Next',
      done: 'Done',
      edit: 'Edit',
      delete: 'Delete',
      add: 'Add',
      search: 'Search',
      filter: 'Filter',
      all: 'All',
      print: 'Print',
      download: 'Download',
      share: 'Share',
      exportCsv: 'Export CSV',
      importCsv: 'Import CSV',
      exportPdf: 'Export PDF',
      yes: 'Yes',
      no: 'No',
      required: 'Required',
      optional: 'Optional',
      essential: 'Essential for care',
      confirm: 'Confirm',
      loading: 'Loading...',
      noData: 'No records found.',
      reveal: 'Reveal',
      hide: 'Hide',
      offline: 'Offline Mode',
      online: 'Online',
      installApp: 'Install App',
      installIosTitle: 'Install on iPhone / iPad',
      installIosBody: 'Tap Share in Safari, then choose "Add to Home Screen".',
      reset: 'Reset',
      clear: 'Clear',
      redo: 'Redo',
      status: 'Status',
      date: 'Date',
      actions: 'Actions',
      language: 'Language',
      readAloud: 'Read aloud',
      stopReading: 'Stop reading',
      view: 'View',
      legalPending: 'Pending',
      legalApproved: 'Approved',
      legalReviewLabel: 'Reviewed by hospital legal',
      generatedFooter: 'Generated by HLG Rotary Hospital Consent Manager',
      dpoContact: 'DPO Contact',
      version: 'Version',
      effectiveDate: 'Effective Date',
      days: 'days',
      overdue: 'Overdue',
      today: 'Today',
      logout: 'Sign Out',
      lockNow: 'Lock App',
      demoNote: 'Clearly fictional demo data for testing only.',
    },
    roles: {
      admin: 'Admin',
      front_desk: 'Front Desk / Registration',
      nurse: 'Nurse',
      doctor: 'Doctor',
      dpo: 'Data Protection Officer',
      medical_records: 'Medical Records',
    },
    status: {
      pending: 'Pending',
      signed: 'Signed',
      withdrawn: 'Withdrawn',
      expired: 'Expired',
      emergency_pending: 'Emergency-pending',
      open: 'Open',
      in_progress: 'In progress',
      resolved: 'Resolved',
      rejected: 'Rejected',
      investigating: 'Investigating',
      contained: 'Contained',
      reported: 'Reported',
      closed: 'Closed',
    },
    purposes: {
      treatment: 'Medical Treatment & Care',
      billing: 'Hospital Billing & Records',
      insurance: 'Insurance / TPA / PMJAY Sharing',
      research: 'Teaching & Research (Optional)',
      photo_video: 'Clinical Photo / Video (Optional)',
      communication: 'SMS / WhatsApp / Call Reminders (Optional)',
    },
    patientTypes: {
      OP: 'OP (Outpatient)',
      IP: 'IP (Inpatient)',
      OT: 'OT (Surgery)',
      Emergency: 'Emergency',
    },
    onboarding: {
      title: 'Initial Setup',
      subtitle: 'Configure Haria L G Rotary Hospital details, default language, and Administrator account.',
      step1Title: 'Hospital Details',
      step2Title: 'Language & Demo Data',
      step3Title: 'Create Admin Account',
      chooseDefaultLang: 'Default App Language',
      createAdminTitle: 'Administrator Login',
      createAdminHint: 'Use a 4 to 8 digit PIN or passphrase. This key protects encrypted patient records on this device.',
      finishSetup: 'Complete Setup',
      loadDemoData: 'Load sample demo patients & records for testing',
      loadDemoHint: 'All demo records are clearly marked as fictional.',
    },
    auth: {
      loginTitle: 'Staff Sign In',
      loginSubtitle: 'Enter your username and PIN to unlock encrypted local records.',
      username: 'Username',
      pin: 'PIN / Password',
      signIn: 'Sign In',
      biometricUnlock: 'Unlock with Biometrics',
      biometricSetup: 'Enable Biometric Unlock on this device',
      invalidCredentials: 'Invalid username or PIN.',
      inactiveUser: 'This user account is disabled. Contact Admin.',
      autoLockNotice: 'For patient privacy, the app locks automatically after 5 minutes of inactivity.',
      demoUsersHeading: 'Test Accounts (Demo PIN: 1234)',
      fillDemo: 'Fill',
      pinMismatch: 'PINs do not match.',
      pinLengthError: 'PIN must be at least 4 characters.',
      sessionLocked: 'Session locked due to inactivity.',
    },
    dashboard: {
      welcome: 'Welcome',
      todayPending: "Today's Pending",
      todaySigned: "Today's Signed",
      todayWithdrawn: 'Withdrawn Today',
      openRequests: 'Open Rights Requests',
      emergencyDeferred: 'Emergency-deferred',
      dueForReview: 'Due for Review',
      otMissingAlerts: 'OT Cases Missing Consents',
      within24Hours: 'Within 24 hours',
      quickActions: 'Quick Actions',
      newPatient: 'Register Patient',
      captureConsent: 'Capture Consent',
      otChecklist: 'OT Checklist',
      verifyDocument: 'Verify Document',
      backupReminderTitle: 'Backup reminder',
      backupReminderBody: 'It has been more than 7 days since your last encrypted backup.',
      backupNow: 'Back up now',
      allOtReady: 'All scheduled OT cases have mandatory consents signed.',
      noEmergencyPending: 'No emergency-deferred consents waiting.',
      noDueForReview: 'No consents currently due for retention review.',
      recentConsents: 'Recent Consents',
    },
    patients: {
      title: 'Patient Registry',
      addPatient: 'Add Patient',
      editPatient: 'Edit Patient',
      searchPlaceholder: 'Search by UHID, name, or mobile...',
      uhid: 'UHID',
      name: 'Patient Full Name',
      dob: 'Date of Birth',
      age: 'Age (Years)',
      sex: 'Sex',
      male: 'Male',
      female: 'Female',
      other: 'Other',
      mobile: 'Mobile Number',
      alternateContact: 'Alternate Contact',
      address: 'Address',
      patientType: 'Patient Type',
      wardBed: 'Ward / Bed',
      treatingDoctor: 'Treating Doctor',
      department: 'Department',
      admissionDate: 'Admission Date',
      plannedProcedure: 'Planned Procedure',
      otDate: 'OT Date & Time',
      insurance: 'Insurance / TPA / PMJAY',
      insuranceScheme: 'Scheme / TPA Name',
      preferredLanguage: 'Consent Language',
      minorFlag: 'Minor (Under 18)',
      incapacityFlag: 'Unable to give consent (Incapacity)',
      nomineeName: 'Nominee Name',
      nomineeRelationship: 'Nominee Relationship',
      profileTitle: 'Patient Profile',
      consentTimeline: 'Consent Timeline',
      startConsent: 'New Consent',
      bulkPrintAdmission: 'Bulk Print Admission Set',
      emergencyFlagBtn: 'Emergency Treatment Started',
      childProtectionNote: 'Under-18 patient: Guardian consent is mandatory. Tracking and marketing communication are disabled.',
      csvImportSuccess: 'Patients imported from CSV.',
      csvImportError: 'Could not read CSV file. Check column headings.',
      guardianRequiredTag: 'Guardian consent required',
      allWards: 'All Wards',
    },
    ot: {
      title: 'OT Consent Checklist',
      subtitle: 'Planned surgical cases sorted by OT date. Red alert indicates surgery within 24 hours with missing consents.',
      complete: 'Complete',
      incomplete: 'Missing',
      surgical: 'Surgical',
      anaesthesia: 'Anaesthesia',
      blood: 'Blood',
      high_risk: 'High-Risk',
      site_marking: 'Site Marking',
      captureMissing: 'Capture',
      noOtCases: 'No OT patients registered.',
      hoursLeft: 'h left',
      overdueOt: 'Scheduled time passed',
    },
    wizard: {
      title: 'Consent Wizard',
      step1: 'Patient',
      step2: 'Notice',
      step3: 'Choices',
      step4: 'Sign',
      step5: 'Review & PDF',
      selectPatient: 'Select Patient',
      selectTemplate: 'Select Consent Form',
      consentLanguage: 'Consent Language',
      noticeHeading: 'Privacy & Data Protection Notice (DPDP Act 2023)',
      noticeIntro: 'Please read or listen to this plain-language notice carefully before giving consent.',
      noticeDataCollected: 'Personal data collected',
      noticePurpose: 'Why we need each item',
      noticeWithdraw: 'How to withdraw consent',
      noticeRights: 'Your rights',
      noticeDpo: 'Data Protection & Grievance Officer',
      noticeComplaint: 'Right to complain to the Data Protection Board of India',
      noticeAckCheckbox: 'I confirm the patient / guardian has seen, heard, or understood this Privacy Notice.',
      noticeAckRequired: 'Please acknowledge the Privacy Notice before continuing.',
      openNoticeFirst: 'Notice must be opened and acknowledged before choices are enabled.',
      granularHeading: 'Choose your consent preferences',
      granularSub: 'Nothing is pre-ticked. Essential items are required for safe medical care. Optional items never block treatment.',
      essentialBadge: 'Essential for care',
      optionalBadge: 'Optional',
      minorNoMarketing: 'Disabled for minor patients (under 18) under DPDP Act 2023.',
      disclosureHeading: 'Who may receive medical updates about you?',
      addRecipient: 'Add Family Member',
      recipientName: 'Full Name',
      recipientRelation: 'Relationship',
      guardianHeading: 'Guardian / Parent Consent (Mandatory)',
      guardianNotice: 'Because this patient is under 18 or unable to provide independent consent, a parent or legal guardian must complete and sign this section.',
      guardianName: 'Guardian Full Name',
      guardianRelation: 'Relationship to Patient',
      guardianIdType: 'ID Type',
      guardianIdLast4: 'Last 4 digits of ID',
      guardianDeclaration: 'I declare I am the lawful parent or guardian authorized to consent on behalf of this patient.',
      affirmativeHeading: 'Explicit Consent Confirmation',
      affirmativeLabel: 'I clearly and voluntarily give my consent for the ticked purposes above after having all my questions answered.',
      assistedMode: 'Assisted consent (contents read aloud / explained to patient)',
      assistedWitnessStatement: 'I, as an independent witness, confirm the entire notice and consent form were explained in plain language and freely agreed to.',
      patientSignature: 'Patient Signature',
      guardianSignature: 'Guardian Signature',
      thumbImpression: 'Thumb Impression Photo (Optional)',
      uploadThumbPhoto: 'Take / Upload Thumb Impression',
      witnessName: 'Witness Name',
      witnessRole: 'Witness Role / Relation',
      witnessSignature: 'Witness Signature',
      doctorName: 'Doctor Name',
      doctorSignature: 'Doctor Signature',
      siteMarkingLabel: 'Surgical site marking confirmed with patient/guardian',
      siteMarkingLocation: 'Marked Site / Side (e.g. Right Knee)',
      signHere: 'Sign inside this box',
      reviewHeading: 'Review & Generate Signed PDF',
      saveAndGeneratePdf: 'Save Consent & Generate PDF',
      englishSideBySide: 'Include English copy side-by-side in PDF',
      consentSaved: 'Consent saved securely with SHA-256 verification hash.',
      validationPatientTemplate: 'Please select a patient and consent template.',
      validationGuardian: 'Complete all guardian fields and declaration to proceed.',
      validationAffirmative: 'Please tick the explicit affirmative consent checkbox.',
      validationSignature: 'Patient/guardian signature or thumb impression is required.',
      validationWitness: 'Witness name and signature are required for this form.',
      validationDoctor: 'Doctor name and signature are required for this form.',
      validationEssential: 'Essential purposes required for medical care must be ticked to sign this consent.',
      validationSiteMarking: 'Please confirm surgical site marking and location.',
      emergencyHeading: 'Declare Emergency Treatment (Deferred Consent)',
      emergencyReason: 'Clinical Reason for Emergency Care',
      emergencyDoctor: 'Attending Doctor',
      emergencyConfirm: 'Record Emergency & Create Pending Task',
      emergencySaved: 'Emergency declared. Pending consent task created.',
    },
    consents: {
      title: 'Consents',
      newConsent: 'Capture Consent',
      otList: 'OT List',
      withdrawConsent: 'Withdraw Consent',
      withdrawPurpose: 'Withdraw Purpose',
      withdrawReason: 'Reason (optional)',
      withdrawWarning: 'Withdrawing stops future processing for this purpose. Existing medical records required by law remain securely archived.',
      withdrawConfirm: 'Confirm Withdrawal',
      withdrawnSuccess: 'Consent withdrawn and audit log updated.',
      verificationId: 'Verification ID',
      documentHash: 'SHA-256 Hash',
      verifyTitle: 'Verify Consent Document',
      verifySubtitle: 'Enter or scan the Verification ID printed on any HLG consent PDF to verify authenticity and tamper status.',
      enterVerificationId: 'Verification ID (e.g. HLG-2026-A1B2C3D4)',
      verifyBtn: 'Verify Record',
      verifyMatch: 'Authentic — Hash matches stored record.',
      verifyMismatch: 'Warning — Hash mismatch detected! Record may be altered.',
      verifyNotFound: 'No consent record found for this Verification ID.',
      printPdf: 'Print PDF',
      downloadPdf: 'Download PDF',
      sharePdf: 'Share PDF',
      signedOn: 'Signed on',
      capturedBy: 'Captured by',
      templateUsed: 'Template',
      tamperVerified: 'Tamper-evident hash verified',
      withdrawnStamp: 'WITHDRAWN',
      downloadBilingual: 'Download with English Copy',
      noConsentsFound: 'No consents match your filter.',
      dueForRetentionReview: 'Due for Retention Review / Erasure',
      approveDeletion: 'Approve Erasure',
      confirmDeleteMsg: 'This action permanently deletes the consent payload after logging the deletion approval in the audit trail.',
    },
    requests: {
      title: 'DPDP Compliance Registers',
      rightsTab: 'Rights Requests',
      breachTab: 'Breach Register',
      retentionTab: 'Retention',
      newRequest: 'Log Rights Request',
      requestType: 'Request Type',
      requesterName: 'Requester Name',
      contact: 'Contact Number / Email',
      description: 'Details of Request',
      dueDate: 'Due Date',
      assignedOwner: 'Assigned Owner',
      resolutionNotes: 'Resolution Notes',
      rejectionReason: 'Rejection Reason',
      types: {
        access: 'Access to Data',
        correction: 'Correction',
        completion: 'Completion',
        erasure: 'Erasure',
        grievance: 'Grievance',
        nomination: 'Nomination',
      },
      newBreach: 'Log Breach Incident',
      incidentDate: 'Incident Date',
      discoveredDate: 'Discovered Date',
      severity: 'Severity',
      dataAffected: 'Data Affected',
      patientsCount: 'Patients Affected',
      actionsTaken: 'Actions Taken',
      dpbInformed: 'Data Protection Board Informed',
      dpbInformedDate: 'DPB Informed Date',
      patientsInformed: 'Affected Patients Informed',
      patientsInformedDate: 'Patients Informed Date',
      noRequests: 'No rights requests logged.',
      noBreaches: 'No breach incidents recorded.',
    },
    more: {
      title: 'More & Administration',
      otList: 'OT Consent List',
      verifyDoc: 'Verify Document (QR / ID)',
      reports: 'Reports & Analytics',
      auditTrail: 'Audit Trail',
      templates: 'Consent Templates',
      users: 'User Management',
      settings: 'Hospital Settings',
      backupRestore: 'Encrypted Backup & Restore',
      help: 'Help & Guide',
      appearance: 'Display & Preferences',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      textSize: 'Text Size',
      textNormal: 'Standard',
      textLarge: 'Large',
      textXLarge: 'Extra Large',
    },
    reports: {
      title: 'Compliance Reports',
      dateFrom: 'From Date',
      dateTo: 'To Date',
      byDepartment: 'By Department / Ward',
      byPatientType: 'By Patient Type',
      byStaff: 'Staff-wise Captured',
      rightsSummary: 'Rights Requests Summary',
      withdrawalsSummary: 'Withdrawals Summary',
      auditExtract: 'Audit Log Extract',
      breachSummary: 'Breach Register',
      total: 'Total',
      signed: 'Signed',
      pending: 'Pending',
      withdrawn: 'Withdrawn',
      complianceRate: 'Compliance',
    },
    audit: {
      title: 'Immutable Audit Trail',
      subtitle: 'Append-only hash-chained log of every login, view, PII reveal, edit, consent, withdrawal, export, and deletion.',
      verifyChain: 'Verify Hash Chain',
      chainValid: 'Hash chain intact — no tampering detected.',
      chainBroken: 'Integrity alert — hash chain break detected!',
      seq: '#',
      timestamp: 'Timestamp',
      actor: 'User / Role',
      action: 'Action',
      summary: 'Summary',
      hash: 'Entry Hash',
    },
    templates: {
      title: 'Consent Template Library',
      addTemplate: 'New Template',
      duplicate: 'Duplicate',
      editTemplate: 'Edit Template',
      versionHistory: 'Version History',
      mandatoryFor: 'Mandatory For',
      retentionDays: 'Retention Period (Days)',
      sectionHeading: 'Section Heading',
      sectionBody: 'Section Text',
      addSection: 'Add Section',
      changeNote: 'Version Change Note',
      legalStatus: 'Legal Review',
      markApproved: 'Mark Approved',
      markPending: 'Mark Pending',
    },
    users: {
      title: 'Users & Roles',
      addUser: 'Add Staff User',
      fullName: 'Full Name',
      username: 'Username',
      role: 'Role',
      department: 'Department',
      newPin: 'PIN (min 4 chars)',
      resetPin: 'Reset PIN',
      active: 'Active',
      disabled: 'Disabled',
      toggleActive: 'Enable / Disable',
      pinUpdated: 'PIN updated and key re-wrapped.',
    },
    settings: {
      title: 'Hospital Settings',
      hospitalProfile: 'Hospital Profile',
      address: 'Hospital Address',
      phone: 'Phone Number',
      email: 'Official Email',
      regNumber: 'Registration Number',
      website: 'Website',
      dpoSection: 'Data Protection Officer (DPO)',
      dpoName: 'DPO Name',
      dpoPhone: 'DPO Phone',
      dpoEmail: 'DPO Email',
      grievanceSection: 'Grievance Officer',
      grievanceName: 'Grievance Officer Name',
      grievancePhone: 'Grievance Officer Phone',
      grievanceEmail: 'Grievance Officer Email',
      dpbWebsite: 'Data Protection Board Portal',
      logoSection: 'Hospital Logo',
      uploadLogo: 'Replace Logo Image',
      resetLogo: 'Use Official Logo',
      syncServerUrl: 'Sync Server URL (Future HIMS / REST API)',
      syncServerHint: 'Leave blank for 100% offline local device storage. See README for API contract.',
      savedSuccess: 'Settings saved.',
      supabaseSection: 'Supabase Database & Vercel Cloud Sync',
      supabaseHint: 'Optional cloud database for multi-device hospital sync when deployed on Vercel. Never enter a service_role key here.',
      supabaseUrl: 'Supabase Project URL',
      supabaseAnonKey: 'Supabase Anon / Publishable Key',
      supabaseEnvDetected: 'Configured via Vercel environment variables (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Values below override them on this device.',
      supabaseEnableSync: 'Enable automatic Supabase sync when online',
      supabaseTestConnection: 'Test Connection',
      supabasePush: 'Push Local → Supabase',
      supabasePull: 'Pull Supabase → Local',
      supabaseLastSync: 'Last Sync',
      supabaseCopySql: 'Copy SQL Schema',
      supabaseDownloadSql: 'Download schema.sql',
      supabaseSqlCopied: 'SQL schema copied to clipboard.',
      supabaseAuthTitle: 'Cloud Authentication (Supabase Auth)',
      supabaseAuthHint: 'Sign in with a staff email and password created in Supabase Authentication → Users so sync passes Row Level Security (RLS). Passwords are never saved on this device.',
      supabaseAuthEmail: 'Supabase Auth Email',
      supabaseAuthPassword: 'Password',
      supabaseAuthSignIn: 'Sign In to Supabase',
      supabaseAuthSignOut: 'Disconnect Auth',
      supabaseAuthSignedInAs: 'Authenticated as',
      supabaseAuthNotSignedIn: 'Not signed in to Supabase Auth (required for production RLS policies).',
      supabaseAuthLoginToggle: 'Also sign into Supabase Cloud Sync (online)',
    },
    backup: {
      title: 'Encrypted Backup & Restore',
      subtitle: 'All records are encrypted with AES-GCM using your chosen passphrase. No data leaves this device unless you save or share the backup file.',
      lastBackup: 'Last Backup',
      never: 'Never backed up',
      passphrase: 'Backup Passphrase',
      confirmPassphrase: 'Confirm Passphrase',
      exportBackup: 'Download Encrypted Backup',
      restoreBackup: 'Restore from Backup File',
      restoreWarning: 'Restoring replaces current local data with the backup contents.',
      backupSuccess: 'Encrypted backup file created.',
      restoreSuccess: 'Backup restored successfully. Please sign in again.',
      passphraseError: 'Enter a matching passphrase (min 6 characters).',
      adminOnlyRestore: 'Only an Administrator can restore backups.',
    },
    help: {
      title: 'Help & Quick Guide',
      intro: 'Short instructions for hospital staff using HLG Rotary Hospital – Consent Manager offline.',
      steps: [
        {
          title: '1. Register or select a patient',
          body: 'Open Patients to add a new OP, IP, OT, or Emergency patient, or import a batch via CSV. Choose the patient’s preferred consent language (English, Gujarati, or Hindi).',
        },
        {
          title: '2. Notice first (DPDP Act 2023)',
          body: 'Every consent begins with a plain-language privacy notice. Use Read Aloud for visually impaired or illiterate patients. Tick the acknowledgement box only after the patient understands.',
        },
        {
          title: '3. Granular choices & guardian flow',
          body: 'Optional purposes are never pre-ticked and never block treatment. Patients under 18 or unable to consent automatically trigger the mandatory parent/guardian section.',
        },
        {
          title: '4. Signatures & tamper-evident PDF',
          body: 'Collect finger-drawn signatures (patient/guardian, witness, and doctor when required). Each signed consent stores a SHA-256 hash and QR code for verification.',
        },
        {
          title: '5. Easy withdrawal & rights requests',
          body: 'Patients can withdraw any purpose with one tap from their timeline. Track Access, Correction, Erasure, Grievance, and Nomination requests under Requests.',
        },
        {
          title: '6. Weekly encrypted backup',
          body: 'Because data stays strictly on this device, Admins should download an encrypted backup file from More → Encrypted Backup & Restore at least every 7 days.',
        },
      ],
    },
  },
  gu: {
    appName: 'HLG રોટરી હોસ્પિટલ – સંમતિ વ્યવસ્થાપક',
    hospitalName: 'હરિયા એલ જી રોટરી હોસ્પિટલ',
    tagline: 'We Care (અમે કાળજી લઈએ છીએ)',
    nav: {
      home: 'હોમ',
      patients: 'દર્દીઓ',
      consents: 'સંમતિઓ',
      requests: 'વિનંતીઓ',
      more: 'વધુ',
    },
    common: {
      save: 'સાચવો',
      cancel: 'રદ કરો',
      close: 'બંધ કરો',
      back: 'પાછળ',
      next: 'આગળ',
      done: 'પૂર્ણ',
      edit: 'ફેરફાર',
      delete: 'કાઢી નાખો',
      add: 'ઉમેરો',
      search: 'શોધો',
      filter: 'ફિલ્ટર',
      all: 'બધા',
      print: 'પ્રિન્ટ',
      download: 'ડાઉનલોડ',
      share: 'શેર કરો',
      exportCsv: 'CSV નિકાસ',
      importCsv: 'CSV આયાત',
      exportPdf: 'PDF નિકાસ',
      yes: 'હા',
      no: 'ના',
      required: 'ફરજિયાત',
      optional: 'વૈકલ્પિક',
      essential: 'સારવાર માટે જરૂરી',
      confirm: 'ખાતરી કરો',
      loading: 'લોડ થઈ રહ્યું છે...',
      noData: 'કોઈ માહિતી મળી નથી.',
      reveal: 'જુઓ',
      hide: 'છુપાવો',
      offline: 'ઓફલાઇન મોડ',
      online: 'ઓનલાઇન',
      installApp: 'એપ ઇન્સ્ટોલ કરો',
      installIosTitle: 'iPhone / iPad પર ઇન્સ્ટોલ કરો',
      installIosBody: 'Safari માં Share બટન દબાવી "Add to Home Screen" પસંદ કરો.',
      reset: 'રીસેટ',
      clear: 'સાફ કરો',
      redo: 'ફરીથી',
      status: 'સ્થિતિ',
      date: 'તારીખ',
      actions: 'ક્રિયાઓ',
      language: 'ભાષા',
      readAloud: 'મોટેથી વાંચો',
      stopReading: 'વાંચવાનું બંધ કરો',
      view: 'જુઓ',
      legalPending: 'બાકી (Pending)',
      legalApproved: 'મંજૂર (Approved)',
      legalReviewLabel: 'હોસ્પિટલ લીગલ દ્વારા તપાસ',
      generatedFooter: 'HLG રોટરી હોસ્પિટલ સંમતિ વ્યવસ્થાપક દ્વારા બનાવેલ',
      dpoContact: 'DPO સંપર્ક',
      version: 'આવૃત્તિ',
      effectiveDate: 'અમલની તારીખ',
      days: 'દિવસ',
      overdue: 'સમયમર્યાદા પૂર્ણ',
      today: 'આજે',
      logout: 'સાઇન આઉટ',
      lockNow: 'એપ લોક કરો',
      demoNote: 'ફક્ત પરીક્ષણ માટે બનાવેલ નમૂનાનો ડેટા.',
    },
    roles: {
      admin: 'એડમિન',
      front_desk: 'ફ્રન્ટ ડેસ્ક / રજીસ્ટ્રેશન',
      nurse: 'નર્સ',
      doctor: 'ડૉક્ટર',
      dpo: 'ડેટા પ્રોટેક્શન ઓફિસર (DPO)',
      medical_records: 'મેડિકલ રેકોર્ડ્સ',
    },
    status: {
      pending: 'બાકી',
      signed: 'સહી કરેલ',
      withdrawn: 'પાછી ખેંચેલી',
      expired: 'સમાપ્ત',
      emergency_pending: 'ઇમરજન્સી-બાકી',
      open: 'ખુલ્લું',
      in_progress: 'પ્રગતિમાં',
      resolved: 'ઉકેલાયેલ',
      rejected: 'નકારવામાં આવેલ',
      investigating: 'તપાસ હેઠળ',
      contained: 'નિયંત્રણમાં',
      reported: 'રિપોર્ટ કરેલ',
      closed: 'બંધ',
    },
    purposes: {
      treatment: 'તબીબી સારવાર અને સંભાળ',
      billing: 'હોસ્પિટલ બિલિંગ અને રેકોર્ડ',
      insurance: 'વીમા / TPA / PMJAY માહિતી શેરિંગ',
      research: 'શિક્ષણ અને સંશોધન (વૈકલ્પિક)',
      photo_video: 'ક્લિનિકલ ફોટો / વીડિયો (વૈકલ્પિક)',
      communication: 'SMS / WhatsApp / કૉલ રિમાઇન્ડર (વૈકલ્પિક)',
    },
    patientTypes: {
      OP: 'OP (બાહ્ય દર્દી)',
      IP: 'IP (દાખલ દર્દી)',
      OT: 'OT (ઓપરેશન)',
      Emergency: 'ઇમરજન્સી',
    },
    onboarding: {
      title: 'પ્રારંભિક સેટઅપ',
      subtitle: 'હરિયા એલ જી રોટરી હોસ્પિટલની વિગતો, મૂળભૂત ભાષા અને એડમિન ખાતું સેટ કરો.',
      step1Title: 'હોસ્પિટલની વિગતો',
      step2Title: 'ભાષા અને નમૂના ડેટા',
      step3Title: 'એડમિન ખાતું બનાવો',
      chooseDefaultLang: 'એપની મૂળભૂત ભાષા',
      createAdminTitle: 'એડમિન લૉગિન',
      createAdminHint: 'ઓછામાં ઓછા 4 અંકનો PIN અથવા પાસવર્ડ રાખો. આનાથી દર્દીનો ડેટા સુરક્ષિત રહેશે.',
      finishSetup: 'સેટઅપ પૂર્ણ કરો',
      loadDemoData: 'પરીક્ષણ માટે નમૂના દર્દીઓ અને સંમતિઓ ઉમેરો',
      loadDemoHint: 'આ બધો ડેટા ફક્ત પરીક્ષણ માટે કાલ્પનિક છે.',
    },
    auth: {
      loginTitle: 'સ્ટાફ સાઇન ઇન',
      loginSubtitle: 'સુરક્ષિત રેકોર્ડ ખોલવા તમારું યુઝરનેમ અને PIN દાખલ કરો.',
      username: 'યુઝરનેમ',
      pin: 'PIN / પાસવર્ડ',
      signIn: 'સાઇન ઇન',
      biometricUnlock: 'ફિંગરપ્રિન્ટ / બાયોમેટ્રિકથી ખોલો',
      biometricSetup: 'આ ઉપકરણ પર બાયોમેટ્રિક અનલોક ચાલુ કરો',
      invalidCredentials: 'યુઝરનેમ અથવા PIN ખોટો છે.',
      inactiveUser: 'આ ખાતું બંધ કરેલું છે. એડમિનનો સંપર્ક કરો.',
      autoLockNotice: 'દર્દીની ગોપનીયતા માટે 5 મિનિટ નિષ્ક્રિય રહેવા પર એપ આપમેળે લોક થશે.',
      demoUsersHeading: 'પરીક્ષણ ખાતાઓ (ડેમો PIN: 1234)',
      fillDemo: 'ભરો',
      pinMismatch: 'બંને PIN મેળ ખાતા નથી.',
      pinLengthError: 'PIN ઓછામાં ઓછો 4 અક્ષરનો હોવો જોઈએ.',
      sessionLocked: 'નિષ્ક્રિયતાને કારણે સત્ર લોક થઈ ગયું છે.',
    },
    dashboard: {
      welcome: 'સ્વાગત છે',
      todayPending: 'આજની બાકી સંમતિ',
      todaySigned: 'આજે સહી કરેલી',
      todayWithdrawn: 'આજે પાછી ખેંચેલી',
      openRequests: 'ખુલ્લી અધિકાર વિનંતીઓ',
      emergencyDeferred: 'ઇમરજન્સી-બાકી સંમતિ',
      dueForReview: 'સમીક્ષા માટે બાકી',
      otMissingAlerts: 'સંમતિ બાકી હોય તેવા OT કેસ',
      within24Hours: '24 કલાકની અંદર',
      quickActions: 'ઝડપી ક્રિયાઓ',
      newPatient: 'દર્દી નોંધો',
      captureConsent: 'સંમતિ લો',
      otChecklist: 'OT ચેકલિસ્ટ',
      verifyDocument: 'દસ્તાવેજ ચકાસો',
      backupReminderTitle: 'બેકઅપ રિમાઇન્ડર',
      backupReminderBody: 'તમારો છેલ્લો સુરક્ષિત બેકઅપ લીધે 7 દિવસથી વધુ સમય થઈ ગયો છે.',
      backupNow: 'હમણાં બેકઅપ લો',
      allOtReady: 'બધા OT કેસોની ફરજિયાત સંમતિઓ પૂર્ણ છે.',
      noEmergencyPending: 'કોઈ ઇમરજન્સી-બાકી સંમતિ નથી.',
      noDueForReview: 'સમીક્ષા માટે કોઈ સંમતિ બાકી નથી.',
      recentConsents: 'તાજેતરની સંમતિઓ',
    },
    patients: {
      title: 'દર્દી રજિસ્ટર',
      addPatient: 'નવો દર્દી ઉમેરો',
      editPatient: 'દર્દીની વિગત સુધારો',
      searchPlaceholder: 'UHID, નામ અથવા મોબાઇલથી શોધો...',
      uhid: 'UHID',
      name: 'દર્દીનું પૂરું નામ',
      dob: 'જન્મ તારીખ',
      age: 'ઉંમર (વર્ષ)',
      sex: 'જાતિ',
      male: 'પુરુષ',
      female: 'સ્ત્રી',
      other: 'અન્ય',
      mobile: 'મોબાઇલ નંબર',
      alternateContact: 'વૈકલ્પિક સંપર્ક નંબર',
      address: 'સરનામું',
      patientType: 'દર્દીનો પ્રકાર',
      wardBed: 'વોર્ડ / બેડ',
      treatingDoctor: 'સારવાર કરનાર ડૉક્ટર',
      department: 'વિભાગ',
      admissionDate: 'દાખલ તારીખ',
      plannedProcedure: 'નક્કી કરેલ ઓપરેશન / સારવાર',
      otDate: 'OT તારીખ અને સમય',
      insurance: 'વીમો / TPA / PMJAY',
      insuranceScheme: 'યોજના / TPA નું નામ',
      preferredLanguage: 'સંમતિની ભાષા',
      minorFlag: 'સગીર (18 વર્ષથી નાના)',
      incapacityFlag: 'સંમતિ આપવા અસમર્થ',
      nomineeName: 'નોમિનીનું નામ',
      nomineeRelationship: 'નોમિની સાથેનો સંબંધ',
      profileTitle: 'દર્દીની વિગત',
      consentTimeline: 'સંમતિ ઇતિહાસ',
      startConsent: 'નવી સંમતિ',
      bulkPrintAdmission: 'બધી દાખલ સંમતિઓ પ્રિન્ટ કરો',
      emergencyFlagBtn: 'ઇમરજન્સી સારવાર શરૂ કરી',
      childProtectionNote: '18 વર્ષથી નાના દર્દી: વાલીની સંમતિ ફરજિયાત છે. ટ્રેકિંગ અને માર્કેટિંગ સંદેશા બંધ છે.',
      csvImportSuccess: 'CSV માંથી દર્દીઓ ઉમેરાયા.',
      csvImportError: 'CSV ફાઇલ વાંચી શકાઈ નથી.',
      guardianRequiredTag: 'વાલીની સંમતિ ફરજિયાત',
      allWards: 'બધા વોર્ડ',
    },
    ot: {
      title: 'OT સંમતિ ચેકલિસ્ટ',
      subtitle: 'નક્કી કરેલ ઓપરેશનના કેસો. લાલ ચેતવણી એટલે 24 કલાકમાં ઓપરેશન છે અને સંમતિ બાકી છે.',
      complete: 'પૂર્ણ',
      incomplete: 'બાકી',
      surgical: 'ઓપરેશન',
      anaesthesia: 'એનેસ્થેસિયા',
      blood: 'રક્તદાન/બ્લડ',
      high_risk: 'હાઈ-રિસ્ક',
      site_marking: 'સાઇટ માર્કિંગ',
      captureMissing: 'સંમતિ લો',
      noOtCases: 'કોઈ OT દર્દી નોંધાયેલ નથી.',
      hoursLeft: 'કલાક બાકી',
      overdueOt: 'નક્કી કરેલ સમય વીતી ગયો',
    },
    wizard: {
      title: 'સંમતિ પ્રક્રિયા',
      step1: 'દર્દી',
      step2: 'સૂચના',
      step3: 'પસંદગી',
      step4: 'સહી',
      step5: 'તપાસ અને PDF',
      selectPatient: 'દર્દી પસંદ કરો',
      selectTemplate: 'સંમતિ ફોર્મ પસંદ કરો',
      consentLanguage: 'સંમતિની ભાષા',
      noticeHeading: 'ગોપનીયતા અને ડેટા સુરક્ષા સૂચના (DPDP એક્ટ 2023)',
      noticeIntro: 'સંમતિ આપતા પહેલા કૃપા કરીને આ સરળ ભાષાની સૂચના ધ્યાનથી વાંચો અથવા સાંભળો.',
      noticeDataCollected: 'કઈ વ્યક્તિગત માહિતી લેવામાં આવે છે',
      noticePurpose: 'દરેક માહિતીનો હેતુ',
      noticeWithdraw: 'સંમતિ કેવી રીતે પાછી ખેંચવી',
      noticeRights: 'તમારા અધિકારો',
      noticeDpo: 'ડેટા પ્રોટેક્શન અને ફરિયાદ અધિકારી',
      noticeComplaint: 'ડેટા પ્રોટેક્શન બોર્ડ ઓફ ઇન્ડિયાને ફરિયાદ કરવાનો અધિકાર',
      noticeAckCheckbox: 'હું ખાતરી આપું છું કે દર્દી / વાલીએ આ ગોપનીયતા સૂચના વાંચી, સાંભળી અને સમજી છે.',
      noticeAckRequired: 'આગળ વધતા પહેલા ગોપનીયતા સૂચનાની સ્વીકૃતિ પર ટિક કરો.',
      openNoticeFirst: 'સૂચના વાંચીને સ્વીકાર્યા પછી જ આગળના વિકલ્પો ખુલશે.',
      granularHeading: 'તમારી સંમતિની પસંદગી કરો',
      granularSub: 'કંઈ પહેલેથી ટિક કરેલું નથી. સારવાર માટે જરૂરી બાબતો અલગ દર્શાવી છે. વૈકલ્પિક બાબત ના પાડવાથી સારવાર રોકાશે નહીં.',
      essentialBadge: 'સારવાર માટે જરૂરી',
      optionalBadge: 'વૈકલ્પિક',
      minorNoMarketing: '18 વર્ષથી નાના દર્દી માટે બંધ (DPDP એક્ટ 2023).',
      disclosureHeading: 'તમારી તબીબી માહિતી કોને આપી શકાય?',
      addRecipient: 'પરિવારના સભ્યનું નામ ઉમેરો',
      recipientName: 'પૂરું નામ',
      recipientRelation: 'સંબંધ',
      guardianHeading: 'વાલી / માતા-પિતાની સંમતિ (ફરજિયાત)',
      guardianNotice: 'દર્દી 18 વર્ષથી નાના હોવાથી અથવા સંમતિ આપવા અસમર્થ હોવાથી માતા-પિતા અથવા કાયદેસર વાલીની સહી ફરજિયાત છે.',
      guardianName: 'વાલીનું પૂરું નામ',
      guardianRelation: 'દર્દી સાથેનો સંબંધ',
      guardianIdType: 'ઓળખપત્રનો પ્રકાર',
      guardianIdLast4: 'ઓળખપત્રના છેલ્લા 4 અંક',
      guardianDeclaration: 'હું જાહેર કરું છું કે હું દર્દી વતી સંમતિ આપવા માટે કાયદેસર માતા-પિતા અથવા વાલી છું.',
      affirmativeHeading: 'સ્પષ્ટ સંમતિની ખાતરી',
      affirmativeLabel: 'મારા બધા પ્રશ્નોના જવાબ મળ્યા બાદ હું ઉપર ટિક કરેલ હેતુઓ માટે સ્વેચ્છાએ મારી સ્પષ્ટ સંમતિ આપું છું.',
      assistedMode: 'સહાયિત સંમતિ (દર્દીને મોટેથી વાંચીને સમજાવવામાં આવ્યું)',
      assistedWitnessStatement: 'સ્વતંત્ર સાક્ષી તરીકે હું ખાતરી આપું છું કે આખી સૂચના અને ફોર્મ સરળ ભાષામાં સમજાવાયું હતું અને દર્દીએ સ્વેચ્છાએ સંમતિ આપી છે.',
      patientSignature: 'દર્દીની સહી',
      guardianSignature: 'વાલીની સહી',
      thumbImpression: 'અંગૂઠાનું નિશાન ફોટો (વૈકલ્પિક)',
      uploadThumbPhoto: 'અંગૂઠાનું નિશાન લો / અપલોડ કરો',
      witnessName: 'સાક્ષીનું નામ',
      witnessRole: 'સાક્ષીનો હોદ્દો / સંબંધ',
      witnessSignature: 'સાક્ષીની સહી',
      doctorName: 'ડૉક્ટરનું નામ',
      doctorSignature: 'ડૉક્ટરની સહી',
      siteMarkingLabel: 'દર્દી/વાલી સાથે ઓપરેશનની જગ્યાનું માર્કિંગ ચકાસ્યું છે',
      siteMarkingLocation: 'માર્ક કરેલી જગ્યા (જેમ કે જમણો ઘૂંટણ)',
      signHere: 'અહીં સહી કરો',
      reviewHeading: 'તપાસ અને PDF બનાવો',
      saveAndGeneratePdf: 'સંમતિ સાચવો અને PDF બનાવો',
      englishSideBySide: 'PDF માં બાજુમાં અંગ્રેજી નકલ પણ સામેલ કરો',
      consentSaved: 'SHA-256 સુરક્ષા હૅશ સાથે સંમતિ સાચવવામાં આવી છે.',
      validationPatientTemplate: 'કૃપા કરીને દર્દી અને સંમતિ ફોર્મ પસંદ કરો.',
      validationGuardian: 'આગળ વધવા માટે વાલીની બધી વિગતો પૂર્ણ કરો.',
      validationAffirmative: 'કૃપા કરીને સ્પષ્ટ સંમતિના બોક્સ પર ટિક કરો.',
      validationSignature: 'દર્દી/વાલીની સહી અથવા અંગૂઠાનું નિશાન જરૂરી છે.',
      validationWitness: 'આ ફોર્મ માટે સાક્ષીનું નામ અને સહી જરૂરી છે.',
      validationDoctor: 'આ ફોર્મ માટે ડૉક્ટરનું નામ અને સહી જરૂરી છે.',
      validationEssential: 'સારવાર માટે જરૂરી બાબતો પર ટિક કરવું ફરજિયાત છે.',
      validationSiteMarking: 'કૃપા કરીને સાઇટ માર્કિંગની જગ્યા અને ખાતરી ઉમેરો.',
      emergencyHeading: 'ઇમરજન્સી સારવાર જાહેરાત (બાકી સંમતિ)',
      emergencyReason: 'ઇમરજન્સી સારવારનું તબીબી કારણ',
      emergencyDoctor: 'હાજર ડૉક્ટર',
      emergencyConfirm: 'ઇમરજન્સી નોંધો અને બાકી સંમતિ ટાસ્ક બનાવો',
      emergencySaved: 'ઇમરજન્સી નોંધાઈ ગઈ. પછી સંમતિ લેવા માટે ટાસ્ક બન્યું છે.',
    },
    consents: {
      title: 'સંમતિઓ',
      newConsent: 'નવી સંમતિ લો',
      otList: 'OT યાદી',
      withdrawConsent: 'સંમતિ પાછી ખેંચો',
      withdrawPurpose: 'હેતુ પાછો ખેંચો',
      withdrawReason: 'કારણ (વૈકલ્પિક)',
      withdrawWarning: 'સંમતિ પાછી ખેંચવાથી આ હેતુ માટે આગળનો ઉપયોગ બંધ થશે. કાયદા મુજબ જરૂરી જૂના તબીબી રેકોર્ડ સુરક્ષિત રહેશે.',
      withdrawConfirm: 'પાછી ખેંચવાની ખાતરી કરો',
      withdrawnSuccess: 'સંમતિ પાછી ખેંચવામાં આવી અને ઓડિટ લોગમાં નોંધ થઈ.',
      verificationId: 'ચકાસણી ID',
      documentHash: 'SHA-256 હૅશ',
      verifyTitle: 'દસ્તાવેજ ચકાસણી',
      verifySubtitle: 'કોઈપણ HLG સંમતિ PDF પર લખેલો Verification ID દાખલ કરી તેની સત્યતા ચકાસો.',
      enterVerificationId: 'Verification ID દાખલ કરો (દા.ત. HLG-2026-A1B2C3D4)',
      verifyBtn: 'રેકોર્ડ ચકાસો',
      verifyMatch: 'અસલી — હૅશ સાચવેલા રેકોર્ડ સાથે મેળ ખાય છે.',
      verifyMismatch: 'ચેતવણી — હૅશ મેળ ખાતો નથી! રેકોર્ડમાં ફેરફાર થયો હોઈ શકે છે.',
      verifyNotFound: 'આ Verification ID માટે કોઈ સંમતિ મળી નથી.',
      printPdf: 'PDF પ્રિન્ટ કરો',
      downloadPdf: 'PDF ડાઉનલોડ કરો',
      sharePdf: 'PDF શેર કરો',
      signedOn: 'સહી તારીખ',
      capturedBy: 'લેનાર સ્ટાફ',
      templateUsed: 'ફોર્મ',
      tamperVerified: 'સુરક્ષા હૅશ ચકાસાયેલ',
      withdrawnStamp: 'પાછી ખેંચેલી (WITHDRAWN)',
      downloadBilingual: 'અંગ્રેજી નકલ સાથે ડાઉનલોડ',
      noConsentsFound: 'કોઈ સંમતિ મળી નથી.',
      dueForRetentionReview: 'જાળવણી સમીક્ષા / નાશ માટે બાકી',
      approveDeletion: 'કાઢી નાખવાની મંજૂરી આપો',
      confirmDeleteMsg: 'ઓડિટ લોગમાં નોંધ કરીને આ સંમતિનો ડેટા કાયમ માટે કાઢી નાખવામાં આવશે.',
    },
    requests: {
      title: 'DPDP અનુપાલન રજિસ્ટર',
      rightsTab: 'અધિકાર વિનંતીઓ',
      breachTab: 'ભંગ (Breach) રજિસ્ટર',
      retentionTab: 'જાળવણી (Retention)',
      newRequest: 'નવી વિનંતી નોંધો',
      requestType: 'વિનંતીનો પ્રકાર',
      requesterName: 'વિનંતી કરનારનું નામ',
      contact: 'સંપર્ક નંબર / ઈમેલ',
      description: 'વિનંતીની વિગત',
      dueDate: 'અંતિમ તારીખ',
      assignedOwner: 'જવાબદાર અધિકારી',
      resolutionNotes: 'ઉકેલ નોંધ',
      rejectionReason: 'નકારવાનું કારણ',
      types: {
        access: 'ડેટા મેળવવો (Access)',
        correction: 'સુધારો (Correction)',
        completion: 'પૂર્ણતા (Completion)',
        erasure: 'ડેટા કાઢી નાખવો (Erasure)',
        grievance: 'ફરિયાદ (Grievance)',
        nomination: 'નોમિનેશન',
      },
      newBreach: 'ભંગની ઘટના નોંધો',
      incidentDate: 'ઘટનાની તારીખ',
      discoveredDate: 'જાણ થયાની તારીખ',
      severity: 'ગંભીરતા',
      dataAffected: 'અસરગ્રસ્ત ડેટા',
      patientsCount: 'અસરગ્રસ્ત દર્દીઓની સંખ્યા',
      actionsTaken: 'લીધેલા પગલાં',
      dpbInformed: 'ડેટા પ્રોટેક્શન બોર્ડને જાણ કરી',
      dpbInformedDate: 'બોર્ડને જાણ કર્યાની તારીખ',
      patientsInformed: 'અસરગ્રસ્ત દર્દીઓને જાણ કરી',
      patientsInformedDate: 'દર્દીઓને જાણ કર્યાની તારીખ',
      noRequests: 'કોઈ અધિકાર વિનંતી નોંધાયેલ નથી.',
      noBreaches: 'કોઈ ભંગની ઘટના નોંધાયેલ નથી.',
    },
    more: {
      title: 'વધુ અને વ્યવસ્થાપન',
      otList: 'OT સંમતિ યાદી',
      verifyDoc: 'દસ્તાવેજ ચકાસો (QR / ID)',
      reports: 'રિપોર્ટ્સ અને વિશ્લેષણ',
      auditTrail: 'ઓડિટ ટ્રેઇલ',
      templates: 'સંમતિ ફોર્મ લાયબ્રેરી',
      users: 'વપરાશકર્તાઓ અને ભૂમિકાઓ',
      settings: 'હોસ્પિટલ સેટિંગ્સ',
      backupRestore: 'સુરક્ષિત બેકઅપ અને રીસ્ટોર',
      help: 'મદદ અને માર્ગદર્શિકા',
      appearance: 'દેખાવ અને પસંદગી',
      darkMode: 'ડાર્ક મોડ',
      lightMode: 'લાઇટ મોડ',
      textSize: 'અક્ષરનું કદ',
      textNormal: 'સામાન્ય',
      textLarge: 'મોટું',
      textXLarge: 'ખૂબ મોટું',
    },
    reports: {
      title: 'અનુપાલન રિપોર્ટ્સ',
      dateFrom: 'તારીખથી',
      dateTo: 'તારીખ સુધી',
      byDepartment: 'વિભાગ / વોર્ડ મુજબ',
      byPatientType: 'દર્દીના પ્રકાર મુજબ',
      byStaff: 'સ્ટાફ મુજબ લીધેલી સંમતિ',
      rightsSummary: 'અધિકાર વિનંતીઓનો સારાંશ',
      withdrawalsSummary: 'પાછી ખેંચેલી સંમતિનો સારાંશ',
      auditExtract: 'ઓડિટ લોગ નકલ',
      breachSummary: 'ભંગ રજિસ્ટર',
      total: 'કુલ',
      signed: 'સહી કરેલ',
      pending: 'બાકી',
      withdrawn: 'પાછી ખેંચેલી',
      complianceRate: 'અનુપાલન',
    },
    audit: {
      title: 'ઓડિટ ટ્રેઇલ (અપરિવર્તનીય)',
      subtitle: 'દરેક લૉગિન, જોવું, મોબાઇલ નંબર જોવો, ફેરફાર, સંમતિ, પાછી ખેંચવી અને નિકાસની હૅશ-ચેઇન નોંધ.',
      verifyChain: 'હૅશ ચેઇન ચકાસો',
      chainValid: 'હૅશ ચેઇન સુરક્ષિત છે — કોઈ ચેડાં થયા નથી.',
      chainBroken: 'ચેતવણી — હૅશ ચેઇનમાં તૂટ મળી છે!',
      seq: 'ક્રમ',
      timestamp: 'સમય',
      actor: 'યુઝર / હોદ્દો',
      action: 'ક્રિયા',
      summary: 'વિગત',
      hash: 'એન્ટ્રી હૅશ',
    },
    templates: {
      title: 'સંમતિ ફોર્મ લાયબ્રેરી',
      addTemplate: 'નવું ફોર્મ',
      duplicate: 'નકલ બનાવો',
      editTemplate: 'ફોર્મ સુધારો',
      versionHistory: 'આવૃત્તિ ઇતિહાસ',
      mandatoryFor: 'ફરજિયાત પ્રકાર',
      retentionDays: 'જાળવણી સમયગાળો (દિવસ)',
      sectionHeading: 'વિભાગનું શીર્ષક',
      sectionBody: 'વિભાગનું લખાણ',
      addSection: 'નવો વિભાગ ઉમેરો',
      changeNote: 'ફેરફારની નોંધ',
      legalStatus: 'લીગલ તપાસ',
      markApproved: 'મંજૂર કરો',
      markPending: 'બાકી રાખો',
    },
    users: {
      title: 'વપરાશકર્તાઓ અને ભૂમિકાઓ',
      addUser: 'નવો સ્ટાફ ઉમેરો',
      fullName: 'પૂરું નામ',
      username: 'યુઝરનેમ',
      role: 'ભૂમિકા',
      department: 'વિભાગ',
      newPin: 'નવો PIN (ઓછામાં ઓછા 4 અક્ષર)',
      resetPin: 'PIN રીસેટ',
      active: 'સક્રિય',
      disabled: 'બંધ',
      toggleActive: 'ચાલુ / બંધ',
      pinUpdated: 'PIN અપડેટ થઈ ગયો છે.',
    },
    settings: {
      title: 'હોસ્પિટલ સેટિંગ્સ',
      hospitalProfile: 'હોસ્પિટલની વિગતો',
      address: 'હોસ્પિટલનું સરનામું',
      phone: 'ફોન નંબર',
      email: 'ઈમેલ',
      regNumber: 'નોંધણી નંબર',
      website: 'વેબસાઇટ',
      dpoSection: 'ડેટા પ્રોટેક્શન ઓફિસર (DPO)',
      dpoName: 'DPO નું નામ',
      dpoPhone: 'DPO ફોન',
      dpoEmail: 'DPO ઈમેલ',
      grievanceSection: 'ફરિયાદ નિવારણ અધિકારી',
      grievanceName: 'અધિકારીનું નામ',
      grievancePhone: 'ફોન નંબર',
      grievanceEmail: 'ઈમેલ',
      dpbWebsite: 'ડેટા પ્રોટેક્શન બોર્ડ પોર્ટલ',
      logoSection: 'હોસ્પિટલ લોગો',
      uploadLogo: 'લોગો બદલો',
      resetLogo: 'મૂળ લોગો વાપરો',
      syncServerUrl: 'સિંક સર્વર URL (ભવિષ્યના HIMS માટે)',
      syncServerHint: 'સંપૂર્ણ ઓફલાઇન ઉપયોગ માટે ખાલી રાખો.',
      savedSuccess: 'સેટિંગ્સ સાચવાઈ ગયા છે.',
      supabaseSection: 'Supabase ડેટાબેઝ અને Vercel ક્લાઉડ સિંક',
      supabaseHint: 'Vercel પર ડિપ્લોય કરતી વખતે મલ્ટી-ડિવાઇસ સિંક માટે વૈકલ્પિક Supabase સેટિંગ્સ. ક્યારેય service_role કી દાખલ કરશો નહીં.',
      supabaseUrl: 'Supabase પ્રોજેક્ટ URL',
      supabaseAnonKey: 'Supabase Anon / Publishable Key',
      supabaseEnvDetected: 'Vercel એન્વાયર્નમેન્ટ વેરિયેબલ દ્વારા સેટ થયેલ છે. નીચેની વિગત તેને આ ઉપકરણ માટે બદલશે.',
      supabaseEnableSync: 'ઓનલાઇન હોય ત્યારે આપમેળે Supabase સિંક ચાલુ રાખો',
      supabaseTestConnection: 'કનેક્શન ચકાસો',
      supabasePush: 'સ્થાનિક → Supabase મોકલો',
      supabasePull: 'Supabase → સ્થાનિક લાવો',
      supabaseLastSync: 'છેલ્લું સિંક',
      supabaseCopySql: 'SQL સ્કીમા કોપી કરો',
      supabaseDownloadSql: 'schema.sql ડાઉનલોડ કરો',
      supabaseSqlCopied: 'SQL સ્કીમા કોપી થઈ ગઈ.',
      supabaseAuthTitle: 'ક્લાઉડ પ્રમાણીકરણ (Supabase Auth)',
      supabaseAuthHint: 'Row Level Security (RLS) પસાર કરવા Supabase Authentication → Users માં બનાવેલ સ્ટાફ ઇમેઇલ અને પાસવર્ડથી સાઇન ઇન કરો. પાસવર્ડ આ ઉપકરણ પર સાચવાતો નથી.',
      supabaseAuthEmail: 'Supabase Auth ઇમેઇલ',
      supabaseAuthPassword: 'પાસવર્ડ',
      supabaseAuthSignIn: 'Supabase માં સાઇન ઇન કરો',
      supabaseAuthSignOut: 'Auth ડિસ્કનેક્ટ કરો',
      supabaseAuthSignedInAs: 'સાઇન ઇન કરેલ',
      supabaseAuthNotSignedIn: 'Supabase Auth માં સાઇન ઇન નથી (પ્રોડક્શન RLS માટે જરૂરી).',
      supabaseAuthLoginToggle: 'Supabase ક્લાઉડ સિંકમાં પણ સાઇન ઇન કરો (ઓનલાઇન)',
    },
    backup: {
      title: 'સુરક્ષિત બેકઅપ અને રીસ્ટોર',
      subtitle: 'બધો ડેટા તમારા પાસફ્રેઝથી AES-GCM એન્ક્રિપ્ટેડ ફાઇલમાં સાચવાય છે.',
      lastBackup: 'છેલ્લો બેકઅપ',
      never: 'ક્યારેય લીધો નથી',
      passphrase: 'બેકઅપ પાસફ્રેઝ',
      confirmPassphrase: 'પાસફ્રેઝ ફરી દાખલ કરો',
      exportBackup: 'એન્ક્રિપ્ટેડ બેકઅપ ડાઉનલોડ કરો',
      restoreBackup: 'બેકઅપ ફાઇલમાંથી રીસ્ટોર કરો',
      restoreWarning: 'રીસ્ટોર કરવાથી હાલનો ડેટા બેકઅપના ડેટાથી બદલાઈ જશે.',
      backupSuccess: 'સુરક્ષિત બેકઅપ ફાઇલ તૈયાર છે.',
      restoreSuccess: 'બેકઅપ સફળતાપૂર્વક રીસ્ટોર થયો.',
      passphraseError: 'ઓછામાં ઓછા 6 અક્ષરનો સરખો પાસફ્રેઝ દાખલ કરો.',
      adminOnlyRestore: 'ફક્ત એડમિન જ બેકઅપ રીસ્ટોર કરી શકે છે.',
    },
    help: {
      title: 'મદદ અને માર્ગદર્શિકા',
      intro: 'ઓફલાઇન ઉપયોગ માટે હોસ્પિટલ સ્ટાફ માટે ટૂંકી માર્ગદર્શિકા.',
      steps: [
        {
          title: '1. દર્દીની નોંધણી કરો',
          body: 'દર્દીઓ વિભાગમાંથી OP, IP, OT અથવા ઇમરજન્સી દર્દી ઉમેરો અને તેમની પસંદગીની ભાષા (અંગ્રેજી, ગુજરાતી, હિન્દી) પસંદ કરો.',
        },
        {
          title: '2. પહેલા સૂચના બતાવો',
          body: 'કોઈપણ સંમતિ પહેલા સરળ ભાષાની ગોપનીયતા સૂચના વાંચીને સંભળાવો અને દર્દી સમજે પછી જ સ્વીકૃતિ ટિક કરો.',
        },
        {
          title: '3. અલગ પસંદગી અને વાલી સંમતિ',
          body: 'વૈકલ્પિક હેતુઓ પહેલેથી ટિક કરેલા નથી. 18 વર્ષથી નાના દર્દી માટે વાલીની વિગતો અને સહી ફરજિયાત છે.',
        },
        {
          title: '4. સહી અને PDF',
          body: 'દર્દી/વાલી, સાક્ષી અને જરૂરી હોય ત્યારે ડૉક્ટરની સહી લો. PDF માં સુરક્ષા હૅશ અને QR કોડ ઉમેરાશે.',
        },
        {
          title: '5. સંમતિ પાછી ખેંચવી અને વિનંતીઓ',
          body: 'એક ટૅપથી કોઈપણ હેતુની સંમતિ પાછી ખેંચી શકાય છે. અધિકાર વિનંતીઓ "વિનંતીઓ" વિભાગમાં નોંધો.',
        },
        {
          title: '6. સાપ્તાહિક બેકઅપ',
          body: 'ડેટા આ ઉપકરણ પર જ રહેતો હોવાથી દર 7 દિવસે એન્ક્રિપ્ટેડ બેકઅપ ડાઉનલોડ કરો.',
        },
      ],
    },
  },
  hi: {
    appName: 'HLG रोटरी अस्पताल – सहमति प्रबंधक',
    hospitalName: 'हरिया एल जी रोटरी अस्पताल',
    tagline: 'We Care (हम देखभाल करते हैं)',
    nav: {
      home: 'होम',
      patients: 'मरीज़',
      consents: 'सहमति',
      requests: 'अनुरोध',
      more: 'अधिक',
    },
    common: {
      save: 'सहेजें',
      cancel: 'रद्द करें',
      close: 'बंद करें',
      back: 'पीछे',
      next: 'आगे',
      done: 'पूर्ण',
      edit: 'बदलें',
      delete: 'हटाएँ',
      add: 'जोड़ें',
      search: 'खोजें',
      filter: 'फ़िल्टर',
      all: 'सभी',
      print: 'प्रिंट',
      download: 'डाउनलोड',
      share: 'शेयर करें',
      exportCsv: 'CSV निर्यात',
      importCsv: 'CSV आयात',
      exportPdf: 'PDF निर्यात',
      yes: 'हाँ',
      no: 'नहीं',
      required: 'अनिवार्य',
      optional: 'वैकल्पिक',
      essential: 'इलाज के लिए ज़रूरी',
      confirm: 'पुष्टि करें',
      loading: 'लोड हो रहा है...',
      noData: 'कोई रिकॉर्ड नहीं मिला।',
      reveal: 'देखें',
      hide: 'छिपाएँ',
      offline: 'ऑफ़लाइन मोड',
      online: 'ऑनलाइन',
      installApp: 'ऐप इंस्टॉल करें',
      installIosTitle: 'iPhone / iPad पर इंस्टॉल करें',
      installIosBody: 'Safari में Share बटन दबाएँ और "Add to Home Screen" चुनें।',
      reset: 'रीसेट',
      clear: 'साफ़ करें',
      redo: 'फिर से',
      status: 'स्थिति',
      date: 'दिनांक',
      actions: 'क्रियाएँ',
      language: 'भाषा',
      readAloud: 'पढ़कर सुनाएँ',
      stopReading: 'पढ़ना रोकें',
      view: 'देखें',
      legalPending: 'लंबित (Pending)',
      legalApproved: 'स्वीकृत (Approved)',
      legalReviewLabel: 'अस्पताल लीगल द्वारा समीक्षा',
      generatedFooter: 'HLG रोटरी अस्पताल सहमति प्रबंधक द्वारा तैयार',
      dpoContact: 'DPO संपर्क',
      version: 'संस्करण',
      effectiveDate: 'लागू तिथि',
      days: 'दिन',
      overdue: 'समय सीमा समाप्त',
      today: 'आज',
      logout: 'साइन आउट',
      lockNow: 'ऐप लॉक करें',
      demoNote: 'केवल परीक्षण के लिए काल्पनिक डेमो डेटा।',
    },
    roles: {
      admin: 'एडमिन',
      front_desk: 'फ्रंट डेस्क / पंजीकरण',
      nurse: 'नर्स',
      doctor: 'डॉक्टर',
      dpo: 'डेटा सुरक्षा अधिकारी (DPO)',
      medical_records: 'मेडिकल रिकॉर्ड्स',
    },
    status: {
      pending: 'लंबित',
      signed: 'हस्ताक्षरित',
      withdrawn: 'वापस ली गई',
      expired: 'समाप्त',
      emergency_pending: 'आपातकालीन-लंबित',
      open: 'खुला',
      in_progress: 'प्रगति पर',
      resolved: 'सुलझाया गया',
      rejected: 'अस्वीकृत',
      investigating: 'जाँच में',
      contained: 'नियंत्रित',
      reported: 'रिपोर्ट किया गया',
      closed: 'बंद',
    },
    purposes: {
      treatment: 'चिकित्सा उपचार और देखभाल',
      billing: 'अस्पताल बिलिंग और रिकॉर्ड',
      insurance: 'बीमा / TPA / PMJAY साझाकरण',
      research: 'शिक्षण और शोध (वैकल्पिक)',
      photo_video: 'क्लिनिकल फ़ोटो / वीडियो (वैकल्पिक)',
      communication: 'SMS / WhatsApp / कॉल रिमाइंडर (वैकल्पिक)',
    },
    patientTypes: {
      OP: 'OP (बाह्य रोगी)',
      IP: 'IP (भर्ती रोगी)',
      OT: 'OT (ऑपरेशन)',
      Emergency: 'आपातकालीन',
    },
    onboarding: {
      title: 'प्रारंभिक सेटअप',
      subtitle: 'हरिया एल जी रोटरी अस्पताल का विवरण, डिफ़ॉल्ट भाषा और एडमिन खाता सेट करें।',
      step1Title: 'अस्पताल का विवरण',
      step2Title: 'भाषा और डेमो डेटा',
      step3Title: 'एडमिन खाता बनाएँ',
      chooseDefaultLang: 'ऐप की डिफ़ॉल्ट भाषा',
      createAdminTitle: 'एडमिन लॉगिन',
      createAdminHint: 'कम से कम 4 अक्षरों का PIN या पासवर्ड रखें। इससे डेटा एन्क्रिप्ट होकर सुरक्षित रहता है।',
      finishSetup: 'सेटअप पूरा करें',
      loadDemoData: 'परीक्षण के लिए नमूना मरीज़ और सहमति जोड़ें',
      loadDemoHint: 'यह सारा डेटा केवल परीक्षण के लिए काल्पनिक है।',
    },
    auth: {
      loginTitle: 'स्टाफ़ साइन इन',
      loginSubtitle: 'एन्क्रिप्टेड रिकॉर्ड खोलने के लिए यूज़रनेम और PIN दर्ज करें।',
      username: 'यूज़रनेम',
      pin: 'PIN / पासवर्ड',
      signIn: 'साइन इन',
      biometricUnlock: 'बायोमेट्रिक से खोलें',
      biometricSetup: 'इस डिवाइस पर बायोमेट्रिक अनलॉक चालू करें',
      invalidCredentials: 'गलत यूज़रनेम या PIN।',
      inactiveUser: 'यह खाता बंद है। एडमिन से संपर्क करें।',
      autoLockNotice: 'मरीज़ की गोपनीयता के लिए 5 मिनट निष्क्रिय रहने पर ऐप अपने आप लॉक हो जाएगा।',
      demoUsersHeading: 'परीक्षण खाते (डेमो PIN: 1234)',
      fillDemo: 'भरें',
      pinMismatch: 'दोनों PIN मेल नहीं खाते।',
      pinLengthError: 'PIN कम से कम 4 अक्षरों का होना चाहिए।',
      sessionLocked: 'निष्क्रियता के कारण सत्र लॉक हो गया।',
    },
    dashboard: {
      welcome: 'स्वागत है',
      todayPending: 'आज की लंबित',
      todaySigned: 'आज हस्ताक्षरित',
      todayWithdrawn: 'आज वापस ली गई',
      openRequests: 'खुले अधिकार अनुरोध',
      emergencyDeferred: 'आपातकालीन-लंबित',
      dueForReview: 'समीक्षा के लिए बाकी',
      otMissingAlerts: 'बिना सहमति वाले OT केस',
      within24Hours: '24 घंटे के भीतर',
      quickActions: 'त्वरित कार्य',
      newPatient: 'मरीज़ जोड़ें',
      captureConsent: 'सहमति लें',
      otChecklist: 'OT चेकलिस्ट',
      verifyDocument: 'दस्तावेज़ सत्यापित करें',
      backupReminderTitle: 'बैकअप अनुस्मारक',
      backupReminderBody: 'आपके अंतिम एन्क्रिप्टेड बैकअप को 7 दिन से अधिक हो गए हैं।',
      backupNow: 'अभी बैकअप लें',
      allOtReady: 'सभी निर्धारित OT केसों की अनिवार्य सहमतियाँ पूरी हैं।',
      noEmergencyPending: 'कोई आपातकालीन-लंबित सहमति नहीं है।',
      noDueForReview: 'समीक्षा के लिए कोई सहमति बाकी नहीं है।',
      recentConsents: 'हाल की सहमतियाँ',
    },
    patients: {
      title: 'मरीज़ रजिस्टर',
      addPatient: 'नया मरीज़ जोड़ें',
      editPatient: 'मरीज़ विवरण बदलें',
      searchPlaceholder: 'UHID, नाम या मोबाइल से खोजें...',
      uhid: 'UHID',
      name: 'मरीज़ का पूरा नाम',
      dob: 'जन्म तिथि',
      age: 'उम्र (वर्ष)',
      sex: 'लिंग',
      male: 'पुरुष',
      female: 'महिला',
      other: 'अन्य',
      mobile: 'मोबाइल नंबर',
      alternateContact: 'वैकल्पिक संपर्क',
      address: 'पता',
      patientType: 'मरीज़ का प्रकार',
      wardBed: 'वार्ड / बेड',
      treatingDoctor: 'इलाज करने वाले डॉक्टर',
      department: 'विभाग',
      admissionDate: 'भर्ती तिथि',
      plannedProcedure: 'निर्धारित ऑपरेशन / प्रक्रिया',
      otDate: 'OT तिथि और समय',
      insurance: 'बीमा / TPA / PMJAY',
      insuranceScheme: 'योजना / TPA नाम',
      preferredLanguage: 'सहमति की भाषा',
      minorFlag: 'नाबालिग (18 वर्ष से कम)',
      incapacityFlag: 'सहमति देने में असमर्थ',
      nomineeName: 'नामित व्यक्ति का नाम',
      nomineeRelationship: 'रिश्ता',
      profileTitle: 'मरीज़ प्रोफ़ाइल',
      consentTimeline: 'सहमति इतिहास',
      startConsent: 'नई सहमति',
      bulkPrintAdmission: 'सभी भर्ती सहमतियाँ प्रिंट करें',
      emergencyFlagBtn: 'आपातकालीन उपचार शुरू हुआ',
      childProtectionNote: '18 वर्ष से कम के मरीज़: अभिभावक की सहमति अनिवार्य है। ट्रैकिंग और मार्केटिंग संदेश बंद हैं।',
      csvImportSuccess: 'CSV से मरीज़ आयात हो गए।',
      csvImportError: 'CSV फ़ाइल पढ़ी नहीं जा सकी।',
      guardianRequiredTag: 'अभिभावक की सहमति अनिवार्य',
      allWards: 'सभी वार्ड',
    },
    ot: {
      title: 'OT सहमति चेकलिस्ट',
      subtitle: 'निर्धारित ऑपरेशन केस। लाल चेतावनी का अर्थ है 24 घंटे के भीतर ऑपरेशन और सहमति बाकी है।',
      complete: 'पूर्ण',
      incomplete: 'बाकी',
      surgical: 'ऑपरेशन',
      anaesthesia: 'एनेस्थीसिया',
      blood: 'रक्त/ब्लड',
      high_risk: 'हाई-रिस्क',
      site_marking: 'साइट मार्किंग',
      captureMissing: 'सहमति लें',
      noOtCases: 'कोई OT मरीज़ पंजीकृत नहीं है।',
      hoursLeft: 'घंटे बाकी',
      overdueOt: 'निर्धारित समय बीत चुका है',
    },
    wizard: {
      title: 'सहमति प्रक्रिया',
      step1: 'मरीज़',
      step2: 'सूचना',
      step3: 'विकल्प',
      step4: 'हस्ताक्षर',
      step5: 'जाँच और PDF',
      selectPatient: 'मरीज़ चुनें',
      selectTemplate: 'सहमति फ़ॉर्म चुनें',
      consentLanguage: 'सहमति की भाषा',
      noticeHeading: 'गोपनीयता एवं डेटा सुरक्षा सूचना (DPDP अधिनियम 2023)',
      noticeIntro: 'सहमति देने से पहले कृपया यह सरल भाषा की सूचना ध्यान से पढ़ें या सुनें।',
      noticeDataCollected: 'कौन-सा व्यक्तिगत डेटा लिया जाता है',
      noticePurpose: 'हर जानकारी का उद्देश्य',
      noticeWithdraw: 'सहमति वापस कैसे लें',
      noticeRights: 'आपके अधिकार',
      noticeDpo: 'डेटा सुरक्षा और शिकायत अधिकारी',
      noticeComplaint: 'डेटा प्रोटेक्शन बोर्ड ऑफ़ इंडिया में शिकायत का अधिकार',
      noticeAckCheckbox: 'मैं पुष्टि करता/करती हूँ कि मरीज़ / अभिभावक ने यह गोपनीयता सूचना देखी, सुनी और समझी है।',
      noticeAckRequired: 'आगे बढ़ने से पहले कृपया गोपनीयता सूचना की पुष्टि करें।',
      openNoticeFirst: 'सूचना पढ़ने और स्वीकार करने के बाद ही विकल्प खुलेंगे।',
      granularHeading: 'अपनी सहमति चुनें',
      granularSub: 'कुछ भी पहले से टिक नहीं है। इलाज के लिए ज़रूरी बातें अलग चिह्नित हैं। वैकल्पिक बातें मना करने से इलाज नहीं रुकेगा।',
      essentialBadge: 'इलाज के लिए ज़रूरी',
      optionalBadge: 'वैकल्पिक',
      minorNoMarketing: '18 वर्ष से कम के मरीज़ के लिए बंद (DPDP अधिनियम 2023)।',
      disclosureHeading: 'मरीज़ के स्वास्थ्य की जानकारी किसे दी जा सकती है?',
      addRecipient: 'परिवार के सदस्य का नाम जोड़ें',
      recipientName: 'पूरा नाम',
      recipientRelation: 'रिश्ता',
      guardianHeading: 'अभिभावक / माता-पिता की सहमति (अनिवार्य)',
      guardianNotice: 'मरीज़ 18 वर्ष से कम उम्र के हैं या सहमति देने में असमर्थ हैं, इसलिए माता-पिता या कानूनी अभिभावक के हस्ताक्षर अनिवार्य हैं।',
      guardianName: 'अभिभावक का पूरा नाम',
      guardianRelation: 'मरीज़ से रिश्ता',
      guardianIdType: 'पहचान पत्र का प्रकार',
      guardianIdLast4: 'पहचान पत्र के अंतिम 4 अंक',
      guardianDeclaration: 'मैं घोषणा करता/करती हूँ कि मैं मरीज़ की ओर से सहमति देने के लिए कानूनी अभिभावक हूँ।',
      affirmativeHeading: 'स्पष्ट सहमति की पुष्टि',
      affirmativeLabel: 'मेरे सभी सवालों के जवाब मिलने के बाद मैं ऊपर टिक किए गए उद्देश्यों के लिए स्वेच्छा से स्पष्ट सहमति देता/देती हूँ।',
      assistedMode: 'सहायित सहमति (मरीज़ को पढ़कर और समझाकर)',
      assistedWitnessStatement: 'स्वतंत्र गवाह के रूप में मैं पुष्टि करता/करती हूँ कि पूरी सूचना सरल भाषा में समझाई गई और मरीज़ ने स्वेच्छा से सहमति दी।',
      patientSignature: 'मरीज़ के हस्ताक्षर',
      guardianSignature: 'अभिभावक के हस्ताक्षर',
      thumbImpression: 'अंगूठे के निशान की फ़ोटो (वैकल्पिक)',
      uploadThumbPhoto: 'अंगूठे का निशान लें / अपलोड करें',
      witnessName: 'गवाह का नाम',
      witnessRole: 'गवाह की भूमिका / रिश्ता',
      witnessSignature: 'गवाह के हस्ताक्षर',
      doctorName: 'डॉक्टर का नाम',
      doctorSignature: 'डॉक्टर के हस्ताक्षर',
      siteMarkingLabel: 'मरीज़/अभिभावक के साथ ऑपरेशन साइट मार्किंग की पुष्टि की गई',
      siteMarkingLocation: 'चिह्नित जगह (जैसे दायाँ घुटना)',
      signHere: 'इस बॉक्स के अंदर हस्ताक्षर करें',
      reviewHeading: 'जाँच और हस्ताक्षरित PDF बनाएँ',
      saveAndGeneratePdf: 'सहमति सहेजें और PDF बनाएँ',
      englishSideBySide: 'PDF में साथ में अंग्रेज़ी प्रति भी जोड़ें',
      consentSaved: 'SHA-256 सुरक्षा हैश के साथ सहमति सुरक्षित हो गई।',
      validationPatientTemplate: 'कृपया मरीज़ और सहमति फ़ॉर्म चुनें।',
      validationGuardian: 'आगे बढ़ने के लिए अभिभावक की सभी जानकारी भरें।',
      validationAffirmative: 'कृपया स्पष्ट सहमति बॉक्स पर टिक करें।',
      validationSignature: 'मरीज़/अभिभावक के हस्ताक्षर या अंगूठे का निशान अनिवार्य है।',
      validationWitness: 'इस फ़ॉर्म के लिए गवाह का नाम और हस्ताक्षर अनिवार्य हैं।',
      validationDoctor: 'इस फ़ॉर्म के लिए डॉक्टर का नाम और हस्ताक्षर अनिवार्य हैं।',
      validationEssential: 'इलाज के लिए ज़रूरी उद्देश्यों को टिक करना अनिवार्य है।',
      validationSiteMarking: 'कृपया साइट मार्किंग की जगह और पुष्टि दर्ज करें।',
      emergencyHeading: 'आपातकालीन उपचार घोषणा (लंबित सहमति)',
      emergencyReason: 'आपातकालीन उपचार का चिकित्सकीय कारण',
      emergencyDoctor: 'उपस्थित डॉक्टर',
      emergencyConfirm: 'आपातकालीन दर्ज करें और लंबित कार्य बनाएँ',
      emergencySaved: 'आपातकालीन उपचार दर्ज हो गया। बाद में सहमति के लिए कार्य बनाया गया।',
    },
    consents: {
      title: 'सहमतियाँ',
      newConsent: 'नई सहमति लें',
      otList: 'OT सूची',
      withdrawConsent: 'सहमति वापस लें',
      withdrawPurpose: 'उद्देश्य वापस लें',
      withdrawReason: 'कारण (वैकल्पिक)',
      withdrawWarning: 'वापस लेने पर इस उद्देश्य के लिए आगे डेटा उपयोग बंद हो जाएगा। कानून के अनुसार ज़रूरी रिकॉर्ड सुरक्षित रहेंगे।',
      withdrawConfirm: 'वापसी की पुष्टि करें',
      withdrawnSuccess: 'सहमति वापस ले ली गई और ऑडिट लॉग अपडेट हुआ।',
      verificationId: 'सत्यापन ID',
      documentHash: 'SHA-256 हैश',
      verifyTitle: 'दस्तावेज़ सत्यापन',
      verifySubtitle: 'किसी भी HLG सहमति PDF पर छपा Verification ID दर्ज कर उसकी सत्यता जाँचें।',
      enterVerificationId: 'Verification ID दर्ज करें (जैसे HLG-2026-A1B2C3D4)',
      verifyBtn: 'रिकॉर्ड जाँचें',
      verifyMatch: 'असली — हैश सहेजे गए रिकॉर्ड से मेल खाता है।',
      verifyMismatch: 'चेतावनी — हैश मेल नहीं खाता! रिकॉर्ड में बदलाव हो सकता है।',
      verifyNotFound: 'इस Verification ID के लिए कोई सहमति नहीं मिली।',
      printPdf: 'PDF प्रिंट करें',
      downloadPdf: 'PDF डाउनलोड करें',
      sharePdf: 'PDF शेयर करें',
      signedOn: 'हस्ताक्षर तिथि',
      capturedBy: 'दर्ज करने वाला स्टाफ़',
      templateUsed: 'फ़ॉर्म',
      tamperVerified: 'सुरक्षा हैश सत्यापित',
      withdrawnStamp: 'वापस ली गई (WITHDRAWN)',
      downloadBilingual: 'अंग्रेज़ी प्रति सहित डाउनलोड',
      noConsentsFound: 'कोई सहमति नहीं मिली।',
      dueForRetentionReview: 'संरक्षण समीक्षा / हटाने के लिए लंबित',
      approveDeletion: 'हटाने की अनुमति दें',
      confirmDeleteMsg: 'ऑडिट लॉग में अनुमोदन दर्ज कर यह सहमति रिकॉर्ड स्थायी रूप से हटाया जाएगा।',
    },
    requests: {
      title: 'DPDP अनुपालन रजिस्टर',
      rightsTab: 'अधिकार अनुरोध',
      breachTab: 'उल्लंघन (Breach) रजिस्टर',
      retentionTab: 'संरक्षण (Retention)',
      newRequest: 'नया अनुरोध दर्ज करें',
      requestType: 'अनुरोध का प्रकार',
      requesterName: 'अनुरोधकर्ता का नाम',
      contact: 'संपर्क नंबर / ईमेल',
      description: 'अनुरोध का विवरण',
      dueDate: 'अंतिम तिथि',
      assignedOwner: 'ज़िम्मेदार अधिकारी',
      resolutionNotes: 'समाधान टिप्पणी',
      rejectionReason: 'अस्वीकृति का कारण',
      types: {
        access: 'डेटा तक पहुँच (Access)',
        correction: 'सुधार (Correction)',
        completion: 'पूर्णता (Completion)',
        erasure: 'डेटा हटाना (Erasure)',
        grievance: 'शिकायत (Grievance)',
        nomination: 'नामांकन (Nomination)',
      },
      newBreach: 'उल्लंघन घटना दर्ज करें',
      incidentDate: 'घटना तिथि',
      discoveredDate: 'पता चलने की तिथि',
      severity: 'गंभीरता',
      dataAffected: 'प्रभावित डेटा',
      patientsCount: 'प्रभावित मरीज़ों की संख्या',
      actionsTaken: 'की गई कार्रवाई',
      dpbInformed: 'डेटा प्रोटेक्शन बोर्ड को सूचित किया',
      dpbInformedDate: 'बोर्ड सूचना तिथि',
      patientsInformed: 'प्रभावित मरीज़ों को सूचित किया',
      patientsInformedDate: 'मरीज़ सूचना तिथि',
      noRequests: 'कोई अधिकार अनुरोध दर्ज नहीं है।',
      noBreaches: 'कोई उल्लंघन घटना दर्ज नहीं है।',
    },
    more: {
      title: 'अधिक एवं प्रशासन',
      otList: 'OT सहमति सूची',
      verifyDoc: 'दस्तावेज़ सत्यापित करें (QR / ID)',
      reports: 'रिपोर्ट और विश्लेषण',
      auditTrail: 'ऑडिट ट्रेल',
      templates: 'सहमति फ़ॉर्म लाइब्रेरी',
      users: 'उपयोगकर्ता और भूमिकाएँ',
      settings: 'अस्पताल सेटिंग्स',
      backupRestore: 'एन्क्रिप्टेड बैकअप और रीस्टोर',
      help: 'सहायता और मार्गदर्शिका',
      appearance: 'डिस्प्ले और पसंद',
      darkMode: 'डार्क मोड',
      lightMode: 'लाइट मोड',
      textSize: 'अक्षर का आकार',
      textNormal: 'सामान्य',
      textLarge: 'बड़ा',
      textXLarge: 'बहुत बड़ा',
    },
    reports: {
      title: 'अनुपालन रिपोर्ट',
      dateFrom: 'दिनांक से',
      dateTo: 'दिनांक तक',
      byDepartment: 'विभाग / वार्ड अनुसार',
      byPatientType: 'मरीज़ के प्रकार अनुसार',
      byStaff: 'स्टाफ़ अनुसार सहमतियाँ',
      rightsSummary: 'अधिकार अनुरोध सारांश',
      withdrawalsSummary: 'वापस ली गई सहमति सारांश',
      auditExtract: 'ऑडिट लॉग प्रति',
      breachSummary: 'उल्लंघन रजिस्टर',
      total: 'कुल',
      signed: 'हस्ताक्षरित',
      pending: 'लंबित',
      withdrawn: 'वापस ली गई',
      complianceRate: 'अनुपालन',
    },
    audit: {
      title: 'अपरिवर्तनीय ऑडिट ट्रेल',
      subtitle: 'हर लॉगिन, देखने, मोबाइल नंबर खोलने, बदलाव, सहमति, वापसी और निर्यात की हैश-चेन प्रविष्टि।',
      verifyChain: 'हैश चेन जाँचें',
      chainValid: 'हैश चेन सुरक्षित है — कोई छेड़छाड़ नहीं मिली।',
      chainBroken: 'चेतावनी — हैश चेन में त्रुटि मिली!',
      seq: 'क्रम',
      timestamp: 'समय',
      actor: 'उपयोगकर्ता / भूमिका',
      action: 'क्रिया',
      summary: 'विवरण',
      hash: 'एंट्री हैश',
    },
    templates: {
      title: 'सहमति फ़ॉर्म लाइब्रेरी',
      addTemplate: 'नया फ़ॉर्म',
      duplicate: 'प्रतिलिपि बनाएँ',
      editTemplate: 'फ़ॉर्म संपादित करें',
      versionHistory: 'संस्करण इतिहास',
      mandatoryFor: 'अनिवार्य प्रकार',
      retentionDays: 'संरक्षण अवधि (दिन)',
      sectionHeading: 'अनुभाग शीर्षक',
      sectionBody: 'अनुभाग विवरण',
      addSection: 'अनुभाग जोड़ें',
      changeNote: 'परिवर्तन टिप्पणी',
      legalStatus: 'लीगल समीक्षा',
      markApproved: 'स्वीकृत चिह्नित करें',
      markPending: 'लंबित चिह्नित करें',
    },
    users: {
      title: 'उपयोगकर्ता और भूमिकाएँ',
      addUser: 'नया स्टाफ़ जोड़ें',
      fullName: 'पूरा नाम',
      username: 'यूज़रनेम',
      role: 'भूमिका',
      department: 'विभाग',
      newPin: 'नया PIN (कम से कम 4 अक्षर)',
      resetPin: 'PIN रीसेट',
      active: 'सक्रिय',
      disabled: 'बंद',
      toggleActive: 'चालू / बंद',
      pinUpdated: 'PIN अपडेट हो गया।',
    },
    settings: {
      title: 'अस्पताल सेटिंग्स',
      hospitalProfile: 'अस्पताल प्रोफ़ाइल',
      address: 'अस्पताल का पता',
      phone: 'फ़ोन नंबर',
      email: 'आधिकारिक ईमेल',
      regNumber: 'पंजीकरण संख्या',
      website: 'वेबसाइट',
      dpoSection: 'डेटा सुरक्षा अधिकारी (DPO)',
      dpoName: 'DPO का नाम',
      dpoPhone: 'DPO फ़ोन',
      dpoEmail: 'DPO ईमेल',
      grievanceSection: 'शिकायत निवारण अधिकारी',
      grievanceName: 'अधिकारी का नाम',
      grievancePhone: 'फ़ोन नंबर',
      grievanceEmail: 'ईमेल',
      dpbWebsite: 'डेटा प्रोटेक्शन बोर्ड पोर्टल',
      logoSection: 'अस्पताल लोगो',
      uploadLogo: 'लोगो बदलें',
      resetLogo: 'मूल लोगो उपयोग करें',
      syncServerUrl: 'सिंक सर्वर URL (भविष्य के HIMS हेतु)',
      syncServerHint: 'पूर्णतः ऑफ़लाइन स्थानीय उपयोग के लिए खाली रखें।',
      savedSuccess: 'सेटिंग्स सहेजी गईं।',
      supabaseSection: 'Supabase डेटाबेस और Vercel क्लाउड सिंक',
      supabaseHint: 'Vercel पर डिप्लॉय करने हेतु वैकल्पिक Supabase मल्टी-डिवाइस सिंक। कभी भी service_role की दर्ज न करें।',
      supabaseUrl: 'Supabase प्रोजेक्ट URL',
      supabaseAnonKey: 'Supabase Anon / Publishable Key',
      supabaseEnvDetected: 'Vercel एनवायरनमेंट वेरिएबल से कॉन्फ़िगर है। नीचे दिए गए मान इस डिवाइस पर उन्हें ओवरराइड करेंगे।',
      supabaseEnableSync: 'ऑनलाइन होने पर स्वचालित Supabase सिंक सक्षम करें',
      supabaseTestConnection: 'कनेक्शन जाँचें',
      supabasePush: 'लोकल → Supabase भेजें',
      supabasePull: 'Supabase → लोकल लाएँ',
      supabaseLastSync: 'अंतिम सिंक',
      supabaseCopySql: 'SQL स्कीमा कॉपी करें',
      supabaseDownloadSql: 'schema.sql डाउनलोड करें',
      supabaseSqlCopied: 'SQL स्कीमा कॉपी हो गई।',
      supabaseAuthTitle: 'क्लाउड प्रमाणीकरण (Supabase Auth)',
      supabaseAuthHint: 'Row Level Security (RLS) पास करने हेतु Supabase Authentication → Users में बनाए गए स्टाफ ईमेल और पासवर्ड से साइन इन करें। पासवर्ड इस डिवाइस पर सहेजा नहीं जाता।',
      supabaseAuthEmail: 'Supabase Auth ईमेल',
      supabaseAuthPassword: 'पासवर्ड',
      supabaseAuthSignIn: 'Supabase में साइन इन करें',
      supabaseAuthSignOut: 'Auth डिस्कनेक्ट करें',
      supabaseAuthSignedInAs: 'साइन इन खाते',
      supabaseAuthNotSignedIn: 'Supabase Auth में साइन इन नहीं है (प्रोडक्शन RLS हेतु आवश्यक)।',
      supabaseAuthLoginToggle: 'Supabase क्लाउड सिंक में भी साइन इन करें (ऑनलाइन)',
    },
    backup: {
      title: 'एन्क्रिप्टेड बैकअप और रीस्टोर',
      subtitle: 'सारा डेटा आपके पासफ़्रेज़ से AES-GCM एन्क्रिप्टेड फ़ाइल में सुरक्षित होता है।',
      lastBackup: 'अंतिम बैकअप',
      never: 'कभी नहीं लिया गया',
      passphrase: 'बैकअप पासफ़्रेज़',
      confirmPassphrase: 'पासफ़्रेज़ पुनः दर्ज करें',
      exportBackup: 'एन्क्रिप्टेड बैकअप डाउनलोड करें',
      restoreBackup: 'बैकअप फ़ाइल से रीस्टोर करें',
      restoreWarning: 'रीस्टोर करने से वर्तमान डेटा बैकअप डेटा से बदल जाएगा।',
      backupSuccess: 'एन्क्रिप्टेड बैकअप फ़ाइल तैयार है।',
      restoreSuccess: 'बैकअप सफलतापूर्वक रीस्टोर हुआ।',
      passphraseError: 'कम से कम 6 अक्षरों का समान पासफ़्रेज़ दर्ज करें।',
      adminOnlyRestore: 'केवल एडमिन ही बैकअप रीस्टोर कर सकते हैं।',
    },
    help: {
      title: 'सहायता और मार्गदर्शिका',
      intro: 'ऑफ़लाइन उपयोग के लिए अस्पताल स्टाफ़ हेतु संक्षिप्त निर्देश।',
      steps: [
        {
          title: '1. मरीज़ जोड़ें या चुनें',
          body: 'मरीज़ अनुभाग से OP, IP, OT या आपातकालीन मरीज़ जोड़ें और उनकी पसंदीदा भाषा (अंग्रेज़ी, गुजराती या हिंदी) चुनें।',
        },
        {
          title: '2. पहले सूचना दिखाएँ',
          body: 'सहमति से पहले सरल भाषा की गोपनीयता सूचना सुनाएँ या दिखाएँ। समझने के बाद ही पुष्टि बॉक्स टिक करें।',
        },
        {
          title: '3. अलग विकल्प और अभिभावक सहमति',
          body: 'वैकल्पिक उद्देश्य कभी पहले से टिक नहीं होते। 18 वर्ष से कम के मरीज़ के लिए अभिभावक विवरण और हस्ताक्षर अनिवार्य हैं।',
        },
        {
          title: '4. हस्ताक्षर और PDF',
          body: 'मरीज़/अभिभावक, गवाह और आवश्यक होने पर डॉक्टर के हस्ताक्षर लें। प्रत्येक PDF में सुरक्षा हैश और QR कोड होता है।',
        },
        {
          title: '5. सहमति वापसी और अधिकार अनुरोध',
          body: 'किसी भी उद्देश्य की सहमति एक टैप से वापस ली जा सकती है। अधिकार अनुरोध "अनुरोध" टैब में दर्ज करें।',
        },
        {
          title: '6. साप्ताहिक बैकअप',
          body: 'डेटा इस डिवाइस पर सुरक्षित रहता है, इसलिए हर 7 दिन में एन्क्रिप्टेड बैकअप अवश्य डाउनलोड करें।',
        },
      ],
    },
  },
};

export function useDict(lang: Language): Dictionary {
  return DICT[lang] || DICT.en;
}
