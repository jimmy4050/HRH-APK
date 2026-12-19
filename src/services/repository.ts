import {
  AuditAction,
  AuditLogEntry,
  BackupPayload,
  BreachIncident,
  ConsentRecord,
  ConsentTemplate,
  HospitalSettings,
  Patient,
  RightsRequest,
  UserRecord,
  UserRole,
} from '../types';
import { DEFAULT_TEMPLATES } from '../data/defaultTemplates';
import {
  DEMO_USERS,
  buildDemoBreaches,
  buildDemoConsents,
  buildDemoPatients,
  buildDemoRightsRequests,
  computeConsentHash,
  getDefaultSettings,
} from '../data/seedData';
import {
  canonicalJson,
  decryptJson,
  decryptWithPassphrase,
  deriveAesKeyFromSecret,
  encryptJson,
  encryptWithPassphrase,
  exportDekRaw,
  generateId,
  generateRawDek,
  hashPin,
  importDekRaw,
  isEncryptedEnvelope,
  randomBase64,
  sha256Hex,
  verifyPin,
} from './crypto';
import { getDb, WrappedKeyRecord } from './db';
import {
  deleteRemoteRecord,
  getSupabaseAuthUser,
  pullAllFromSupabase,
  pushAllToSupabase,
  pushAuditEntry,
  pushBreach,
  pushConsent,
  pushPatient,
  pushRightsRequest,
  pushSingleSetting,
  pushTemplate,
  pushUser,
  signInSupabaseWithPassword,
  signOutSupabase,
  SupabaseAuthUser,
} from './supabaseClient';

/**
 * Single Repository / Service Layer for HLG Rotary Hospital – Consent Manager.
 *
 * Today: stores all records locally in IndexedDB with Web Crypto AES-GCM encryption at rest.
 * Future HIMS/REST API Integration: implement the `HospitalDataRepository` interface against
 * `settings.syncServerUrl` and swap the exported `repo` instance without modifying any UI component.
 */

const GENESIS_HASH = '0'.repeat(64);
const META_WRAPPED_KEYS = 'wrapped_deks';
const META_INITIALIZED = 'initialized';

export interface ActiveSession {
  user: UserRecord;
  dek: CryptoKey;
}

class LocalEncryptedRepository {
  private session: ActiveSession | null = null;
  private auditChainLock: Promise<void> = Promise.resolve();

  getSession(): ActiveSession | null {
    return this.session;
  }

  clearSession(): void {
    this.session = null;
  }

  private requireDek(): CryptoKey {
    if (!this.session) {
      throw new Error('Session locked. Please sign in.');
    }
    return this.session.dek;
  }

  private async getWrappedKeysMap(): Promise<Record<string, WrappedKeyRecord>> {
    const db = await getDb();
    const row = await db.get('meta', META_WRAPPED_KEYS);
    return (row?.value as Record<string, WrappedKeyRecord>) || {};
  }

  private async saveWrappedKeysMap(map: Record<string, WrappedKeyRecord>): Promise<void> {
    const db = await getDb();
    await db.put('meta', { key: META_WRAPPED_KEYS, value: map });
  }

  private async wrapDekForUser(userId: string, pin: string, dek: CryptoKey): Promise<WrappedKeyRecord> {
    const salt = randomBase64(16);
    const kek = await deriveAesKeyFromSecret(pin, salt);
    const rawDek = await exportDekRaw(dek);
    const envelope = await encryptJson({ rawDek }, kek);
    return { userId, salt, envelope };
  }

  private async unwrapDekForUser(wrapped: WrappedKeyRecord, pin: string): Promise<CryptoKey> {
    const kek = await deriveAesKeyFromSecret(pin, wrapped.salt);
    const payload = await decryptJson<{ rawDek: string }>(wrapped.envelope, kek);
    return importDekRaw(payload.rawDek);
  }

  async isInitialized(): Promise<boolean> {
    const db = await getDb();
    const row = await db.get('meta', META_INITIALIZED);
    return row?.value === true;
  }

  async getSettings(): Promise<HospitalSettings> {
    const db = await getDb();
    const row = await db.get('settings', 'default');
    if (row?.data) {
      return row.data as HospitalSettings;
    }
    const defaults = getDefaultSettings();
    await db.put('settings', { id: 'default', data: defaults });
    return defaults;
  }

  async saveSettings(settings: HospitalSettings, logChange = true): Promise<HospitalSettings> {
    const db = await getDb();
    const updated: HospitalSettings = { ...settings, updatedAt: new Date().toISOString() };
    await db.put('settings', { id: 'default', data: updated });
    if (logChange && this.session) {
      await this.appendAudit('edit', 'settings', 'default', 'Updated hospital settings');
      pushSingleSetting(updated).catch(() => {});
    }
    return updated;
  }

  async getUsersPublic(): Promise<UserRecord[]> {
    const db = await getDb();
    const rows = await db.getAll('users');
    return rows.map((r) => r.data as UserRecord);
  }

  async completeOnboarding(params: {
    settings: Partial<HospitalSettings>;
    adminFullName: string;
    adminUsername: string;
    adminPin: string;
    loadDemoData: boolean;
  }): Promise<ActiveSession> {
    const db = await getDb();
    const existingSettings = await this.getSettings();
    const mergedSettings: HospitalSettings = {
      ...existingSettings,
      ...params.settings,
      id: 'default',
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    };
    await db.put('settings', { id: 'default', data: mergedSettings });

    const dek = await generateRawDek();
    const wrappedMap: Record<string, WrappedKeyRecord> = {};

    // Create chosen Admin user
    const { hash, salt } = await hashPin(params.adminPin);
    const adminUser: UserRecord = {
      id: 'user_admin_primary',
      username: params.adminUsername.trim().toLowerCase(),
      fullName: params.adminFullName.trim(),
      role: 'admin',
      department: 'Administration',
      pinHash: hash,
      salt,
      active: true,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    await db.put('users', { id: adminUser.id, username: adminUser.username, data: adminUser });
    wrappedMap[adminUser.id] = await this.wrapDekForUser(adminUser.id, params.adminPin, dek);

    // Always seed default templates
    for (const tpl of DEFAULT_TEMPLATES) {
      await db.put('templates', { id: tpl.id, data: tpl });
    }

    // Optionally seed demo users & clinical records
    if (params.loadDemoData) {
      for (const du of DEMO_USERS) {
        if (du.username === adminUser.username) continue;
        const duCred = await hashPin(du.pin);
        const u: UserRecord = {
          id: `demo_${du.username}`,
          username: du.username,
          fullName: du.fullName,
          role: du.role,
          department: du.department,
          pinHash: duCred.hash,
          salt: duCred.salt,
          active: true,
          createdAt: new Date().toISOString(),
        };
        await db.put('users', { id: u.id, username: u.username, data: u });
        wrappedMap[u.id] = await this.wrapDekForUser(u.id, du.pin, dek);
      }

      const demoPatients = buildDemoPatients();
      for (const p of demoPatients) {
        await db.put('patients', { id: p.id, data: await encryptJson(p, dek) });
      }

      const demoConsents = await buildDemoConsents(mergedSettings.deviceId);
      for (const c of demoConsents) {
        await db.put('consents', { id: c.id, data: await encryptJson(c, dek) });
      }

      const demoReqs = buildDemoRightsRequests();
      for (const r of demoReqs) {
        await db.put('rightsRequests', { id: r.id, data: await encryptJson(r, dek) });
      }

      const demoBreaches = buildDemoBreaches();
      for (const b of demoBreaches) {
        await db.put('breaches', { id: b.id, data: await encryptJson(b, dek) });
      }
    }

    await this.saveWrappedKeysMap(wrappedMap);
    await db.put('meta', { key: META_INITIALIZED, value: true });

    this.session = { user: adminUser, dek };
    await this.appendAudit(
      'create',
      'system',
      'onboarding',
      `Onboarding completed. Demo data: ${params.loadDemoData ? 'Loaded' : 'Skipped'}`
    );
    return this.session;
  }

  async login(username: string, pin: string): Promise<ActiveSession> {
    const db = await getDb();
    const uname = username.trim().toLowerCase();
    const row = await db.getFromIndex('users', 'by-username', uname);
    if (!row) {
      await this.appendAudit('login_failed', 'auth', uname, `Unknown username login attempt: ${uname}`);
      throw new Error('INVALID_CREDENTIALS');
    }
    const user = row.data as UserRecord;
    if (!user.active) {
      await this.appendAudit('login_failed', 'auth', user.id, `Disabled user login attempt: ${uname}`);
      throw new Error('INACTIVE_USER');
    }
    const ok = await verifyPin(pin, user.pinHash, user.salt);
    if (!ok) {
      await this.appendAudit('login_failed', 'auth', user.id, `Invalid PIN attempt for ${uname}`);
      throw new Error('INVALID_CREDENTIALS');
    }
    const wrappedMap = await this.getWrappedKeysMap();
    const wrapped = wrappedMap[user.id];
    if (!wrapped) {
      throw new Error('KEY_MISSING');
    }
    const dek = await this.unwrapDekForUser(wrapped, pin);
    const updatedUser: UserRecord = { ...user, lastLoginAt: new Date().toISOString() };
    await db.put('users', { id: updatedUser.id, username: updatedUser.username, data: updatedUser });

    this.session = { user: updatedUser, dek };
    await this.appendAudit('login', 'auth', updatedUser.id, `User ${updatedUser.username} (${updatedUser.role}) signed in`);
    return this.session;
  }

  async logout(): Promise<void> {
    if (this.session) {
      await this.appendAudit('logout', 'auth', this.session.user.id, `User ${this.session.user.username} signed out`);
    }
    const settings = await this.getSettings().catch(() => null);
    await signOutSupabase(settings);
    this.session = null;
  }

  // --- User Management (Admin only) ---
  async createUser(input: {
    username: string;
    fullName: string;
    role: UserRole;
    department: string;
    pin: string;
  }): Promise<UserRecord> {
    const dek = this.requireDek();
    const db = await getDb();
    const uname = input.username.trim().toLowerCase();
    const existing = await db.getFromIndex('users', 'by-username', uname);
    if (existing) throw new Error('Username already exists');

    const { hash, salt } = await hashPin(input.pin);
    const user: UserRecord = {
      id: generateId('usr'),
      username: uname,
      fullName: input.fullName.trim(),
      role: input.role,
      department: input.department.trim() || 'General',
      pinHash: hash,
      salt,
      active: true,
      createdAt: new Date().toISOString(),
    };
    await db.put('users', { id: user.id, username: user.username, data: user });
    const wrappedMap = await this.getWrappedKeysMap();
    wrappedMap[user.id] = await this.wrapDekForUser(user.id, input.pin, dek);
    await this.saveWrappedKeysMap(wrappedMap);
    await this.appendAudit('user_admin', 'user', user.id, `Created user ${user.username} (${user.role})`);
    this.getSettings().then((s) => pushUser(user, s)).catch(() => {});
    return user;
  }

  async setUserActive(userId: string, active: boolean): Promise<UserRecord> {
    this.requireDek();
    const db = await getDb();
    const row = await db.get('users', userId);
    if (!row) throw new Error('User not found');
    const updated: UserRecord = { ...(row.data as UserRecord), active };
    await db.put('users', { id: updated.id, username: updated.username, data: updated });
    await this.appendAudit('user_admin', 'user', userId, `${active ? 'Enabled' : 'Disabled'} user ${updated.username}`);
    this.getSettings().then((s) => pushUser(updated, s)).catch(() => {});
    return updated;
  }

  async resetUserPin(userId: string, newPin: string): Promise<void> {
    const dek = this.requireDek();
    const db = await getDb();
    const row = await db.get('users', userId);
    if (!row) throw new Error('User not found');
    const { hash, salt } = await hashPin(newPin);
    const updated: UserRecord = { ...(row.data as UserRecord), pinHash: hash, salt };
    await db.put('users', { id: updated.id, username: updated.username, data: updated });
    const wrappedMap = await this.getWrappedKeysMap();
    wrappedMap[userId] = await this.wrapDekForUser(userId, newPin, dek);
    await this.saveWrappedKeysMap(wrappedMap);
    await this.appendAudit('user_admin', 'user', userId, `Reset PIN for ${updated.username}`);
    this.getSettings().then((s) => pushUser(updated, s)).catch(() => {});
  }

  async registerBiometricForCurrentUser(): Promise<string> {
    if (!this.session) throw new Error('Not signed in');
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const userIdBytes = new TextEncoder().encode(this.session.user.id);
    const cred = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'HLG Rotary Hospital – Consent Manager' },
        user: {
          id: userIdBytes,
          name: this.session.user.username,
          displayName: this.session.user.fullName,
        },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'preferred',
        },
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!cred) throw new Error('Biometric registration cancelled');
    const credId = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
    const db = await getDb();
    const updated: UserRecord = { ...this.session.user, webAuthnCredentialId: credId };
    await db.put('users', { id: updated.id, username: updated.username, data: updated });
    this.session.user = updated;
    await this.appendAudit('user_admin', 'auth', updated.id, `Registered platform biometric for ${updated.username}`);
    return credId;
  }

  // --- Patients (AES-GCM Encrypted) ---
  async getPatients(): Promise<Patient[]> {
    const dek = this.requireDek();
    const db = await getDb();
    const rows = await db.getAll('patients');
    const out: Patient[] = [];
    for (const r of rows) {
      if (isEncryptedEnvelope(r.data)) {
        out.push(await decryptJson<Patient>(r.data, dek));
      } else {
        out.push(r.data as Patient);
      }
    }
    return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async savePatient(patient: Patient, isNew: boolean): Promise<Patient> {
    const dek = this.requireDek();
    const db = await getDb();
    const now = new Date().toISOString();
    const record: Patient = {
      ...patient,
      updatedAt: now,
      createdAt: isNew ? now : patient.createdAt || now,
      createdBy: isNew ? this.session!.user.username : patient.createdBy,
    };
    await db.put('patients', { id: record.id, data: await encryptJson(record, dek) });
    await this.appendAudit(
      isNew ? 'create' : 'edit',
      'patient',
      record.id,
      `${isNew ? 'Registered' : 'Updated'} patient ${record.uhid} (${record.patientType})`
    );
    this.getSettings().then((s) => pushPatient(record, s)).catch(() => {});
    return record;
  }

  async deletePatient(id: string, uhid: string): Promise<void> {
    this.requireDek();
    const db = await getDb();
    await db.delete('patients', id);
    await this.appendAudit('delete', 'patient', id, `Deleted patient record ${uhid}`);
    this.getSettings().then((s) => deleteRemoteRecord('hlg_patients', id, s)).catch(() => {});
  }

  // --- Templates ---
  async getTemplates(): Promise<ConsentTemplate[]> {
    const db = await getDb();
    const rows = await db.getAll('templates');
    if (rows.length === 0) {
      for (const tpl of DEFAULT_TEMPLATES) {
        await db.put('templates', { id: tpl.id, data: tpl });
      }
      return DEFAULT_TEMPLATES;
    }
    return rows.map((r) => r.data as ConsentTemplate).sort((a, b) => a.code.localeCompare(b.code));
  }

  async saveTemplate(template: ConsentTemplate, changeNote?: string): Promise<ConsentTemplate> {
    this.requireDek();
    const db = await getDb();
    const now = new Date().toISOString();
    const existing = await db.get('templates', template.id);
    let updated: ConsentTemplate = { ...template, updatedAt: now };

    if (existing && changeNote) {
      const prev = existing.data as ConsentTemplate;
      const parts = prev.version.split('.').map((n) => parseInt(n, 10) || 0);
      const nextVersion = `${parts[0]}.${(parts[1] || 0) + 1}`;
      updated = {
        ...updated,
        version: nextVersion,
        effectiveDate: now.slice(0, 10),
        versionHistory: [
          {
            version: nextVersion,
            effectiveDate: now.slice(0, 10),
            editedBy: this.session!.user.fullName,
            changeNote,
            sections: updated.sections,
            purposes: updated.purposes,
          },
          ...(prev.versionHistory || []),
        ],
      };
    }
    await db.put('templates', { id: updated.id, data: updated });
    await this.appendAudit(
      existing ? 'edit' : 'create',
      'template',
      updated.id,
      `${existing ? 'Updated' : 'Created'} template ${updated.code} v${updated.version}`
    );
    this.getSettings().then((s) => pushTemplate(updated, s)).catch(() => {});
    return updated;
  }

  // --- Consents (AES-GCM Encrypted + SHA-256 Tamper Hash) ---
  async getConsents(): Promise<ConsentRecord[]> {
    const dek = this.requireDek();
    const db = await getDb();
    const rows = await db.getAll('consents');
    const out: ConsentRecord[] = [];
    for (const r of rows) {
      if (isEncryptedEnvelope(r.data)) {
        out.push(await decryptJson<ConsentRecord>(r.data, dek));
      } else {
        out.push(r.data as ConsentRecord);
      }
    }
    return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async saveConsent(record: ConsentRecord, auditAction: AuditAction = 'consent_given'): Promise<ConsentRecord> {
    const dek = this.requireDek();
    const db = await getDb();
    const now = new Date().toISOString();
    const toHash: ConsentRecord = { ...record, updatedAt: now };
    toHash.sha256Hash = await computeConsentHash(toHash);
    await db.put('consents', { id: toHash.id, data: await encryptJson(toHash, dek) });
    await this.appendAudit(
      auditAction,
      'consent',
      toHash.id,
      `${auditAction} · ${toHash.verificationId} · ${toHash.patientUhid} · ${toHash.templateCode} v${toHash.templateVersion} (${toHash.language})`
    );
    this.getSettings().then((s) => pushConsent(toHash, s)).catch(() => {});
    return toHash;
  }

  async verifyConsentById(verificationId: string): Promise<{
    found: boolean;
    record?: ConsentRecord;
    hashMatches?: boolean;
    computedHash?: string;
  }> {
    const consents = await this.getConsents();
    const target = consents.find(
      (c) => c.verificationId.trim().toUpperCase() === verificationId.trim().toUpperCase()
    );
    if (!target) {
      await this.appendAudit('verify', 'consent', verificationId, `Verification lookup not found: ${verificationId}`);
      return { found: false };
    }
    const computed = await computeConsentHash(target);
    const hashMatches = computed === target.sha256Hash;
    await this.appendAudit(
      'verify',
      'consent',
      target.id,
      `Verified ${target.verificationId}: ${hashMatches ? 'MATCH' : 'MISMATCH'}`
    );
    return { found: true, record: target, hashMatches, computedHash: computed };
  }

  async withdrawConsentPurpose(
    consentId: string,
    purposeKey: string | 'ALL',
    reason: string
  ): Promise<ConsentRecord> {
    const consents = await this.getConsents();
    const current = consents.find((c) => c.id === consentId);
    if (!current) throw new Error('Consent not found');
    const now = new Date().toISOString();
    const actor = this.session?.user.fullName || 'Staff';

    const updatedChoices = current.purposeChoices.map((pc) => {
      if (purposeKey === 'ALL' || pc.key === purposeKey) {
        return {
          ...pc,
          granted: false,
          withdrawnAt: now,
          withdrawnReason: reason || 'Patient request',
          withdrawnBy: actor,
        };
      }
      return pc;
    });

    const anyRemaining = updatedChoices.some((p) => p.granted);
    const updated: ConsentRecord = {
      ...current,
      purposeChoices: updatedChoices,
      status: purposeKey === 'ALL' || !anyRemaining ? 'withdrawn' : current.status,
      withdrawnAt: purposeKey === 'ALL' || !anyRemaining ? now : current.withdrawnAt,
      withdrawnReason: reason || current.withdrawnReason || 'Patient request',
      withdrawnBy: actor,
      updatedAt: now,
    };
    updated.sha256Hash = await computeConsentHash(updated);
    const dek = this.requireDek();
    const db = await getDb();
    await db.put('consents', { id: updated.id, data: await encryptJson(updated, dek) });
    await this.appendAudit(
      'consent_withdrawn',
      'consent',
      updated.id,
      `Withdrew ${purposeKey} on ${updated.verificationId} (${updated.patientUhid}). Reason: ${reason || 'N/A'}`
    );
    this.getSettings().then((s) => pushConsent(updated, s)).catch(() => {});
    return updated;
  }

  async deleteExpiredConsent(consentId: string, verificationId: string): Promise<void> {
    this.requireDek();
    const db = await getDb();
    await db.delete('consents', consentId);
    await this.appendAudit(
      'delete',
      'consent',
      consentId,
      `Retention erasure approved and executed for ${verificationId}`
    );
    this.getSettings().then((s) => deleteRemoteRecord('hlg_consents', consentId, s)).catch(() => {});
  }

  // --- Data Principal Rights Requests ---
  async getRightsRequests(): Promise<RightsRequest[]> {
    const dek = this.requireDek();
    const db = await getDb();
    const rows = await db.getAll('rightsRequests');
    const out: RightsRequest[] = [];
    for (const r of rows) {
      out.push(isEncryptedEnvelope(r.data) ? await decryptJson<RightsRequest>(r.data, dek) : (r.data as RightsRequest));
    }
    return out.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }

  async saveRightsRequest(req: RightsRequest, isNew: boolean): Promise<RightsRequest> {
    const dek = this.requireDek();
    const db = await getDb();
    const updated: RightsRequest = { ...req, updatedAt: new Date().toISOString() };
    await db.put('rightsRequests', { id: updated.id, data: await encryptJson(updated, dek) });
    await this.appendAudit(
      isNew ? 'create' : 'edit',
      'rights_request',
      updated.id,
      `${isNew ? 'Logged' : 'Updated'} rights request ${updated.referenceNo} (${updated.type} · ${updated.status})`
    );
    this.getSettings().then((s) => pushRightsRequest(updated, s)).catch(() => {});
    return updated;
  }

  // --- Breach Register ---
  async getBreaches(): Promise<BreachIncident[]> {
    const dek = this.requireDek();
    const db = await getDb();
    const rows = await db.getAll('breaches');
    const out: BreachIncident[] = [];
    for (const r of rows) {
      out.push(isEncryptedEnvelope(r.data) ? await decryptJson<BreachIncident>(r.data, dek) : (r.data as BreachIncident));
    }
    return out.sort((a, b) => b.incidentDate.localeCompare(a.incidentDate));
  }

  async saveBreach(item: BreachIncident, isNew: boolean): Promise<BreachIncident> {
    const dek = this.requireDek();
    const db = await getDb();
    const updated: BreachIncident = { ...item, updatedAt: new Date().toISOString() };
    await db.put('breaches', { id: updated.id, data: await encryptJson(updated, dek) });
    await this.appendAudit(
      isNew ? 'create' : 'edit',
      'breach',
      updated.id,
      `${isNew ? 'Logged' : 'Updated'} breach incident ${updated.referenceNo} (${updated.severity} · ${updated.status})`
    );
    this.getSettings().then((s) => pushBreach(updated, s)).catch(() => {});
    return updated;
  }

  // --- Append-only Hash-Chained Audit Trail ---
  async appendAudit(
    action: AuditAction,
    entityType: string,
    entityId: string | undefined,
    summary: string
  ): Promise<void> {
    const run = async () => {
      const db = await getDb();
      const settings = await this.getSettings();
      const all = await db.getAllFromIndex('auditLogs', 'by-seq');
      const last = all.length > 0 ? (all[all.length - 1].data as AuditLogEntry) : null;
      const seq = last ? last.seq + 1 : 1;
      const prevHash = last ? last.entryHash : GENESIS_HASH;
      const timestamp = new Date().toISOString();
      const user = this.session?.user;
      const partial = {
        id: `aud_${seq}_${Date.now().toString(36)}`,
        seq,
        timestamp,
        userId: user?.id || 'system',
        username: user?.username || 'system',
        userRole: user?.role || ('system' as const),
        action,
        entityType,
        entityId,
        summary,
        deviceId: settings.deviceId,
        prevHash,
      };
      const entryHash = await sha256Hex(canonicalJson(partial));
      const full: AuditLogEntry = { ...partial, entryHash };
      await db.put('auditLogs', { id: full.id, seq: full.seq, data: full });
      pushAuditEntry(full, settings).catch(() => {});
    };
    this.auditChainLock = this.auditChainLock.then(run).catch(run);
    await this.auditChainLock;
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    const db = await getDb();
    const rows = await db.getAllFromIndex('auditLogs', 'by-seq');
    return rows.map((r) => r.data as AuditLogEntry).reverse();
  }

  async verifyAuditChain(): Promise<{ valid: boolean; brokenAtSeq?: number; totalEntries: number }> {
    const db = await getDb();
    const rows = await db.getAllFromIndex('auditLogs', 'by-seq');
    let expectedPrev = GENESIS_HASH;
    for (const row of rows) {
      const entry = row.data as AuditLogEntry;
      if (entry.prevHash !== expectedPrev) {
        return { valid: false, brokenAtSeq: entry.seq, totalEntries: rows.length };
      }
      const { entryHash, ...rest } = entry;
      const recomputed = await sha256Hex(canonicalJson(rest));
      if (recomputed !== entryHash) {
        return { valid: false, brokenAtSeq: entry.seq, totalEntries: rows.length };
      }
      expectedPrev = entryHash;
    }
    return { valid: true, totalEntries: rows.length };
  }

  // --- Encrypted Full Backup & Restore ---
  async createEncryptedBackup(passphrase: string): Promise<string> {
    this.requireDek();
    const settings = await this.getSettings();
    const users = await this.getUsersPublic();
    const patients = await this.getPatients();
    const templates = await this.getTemplates();
    const consents = await this.getConsents();
    const rightsRequests = await this.getRightsRequests();
    const breaches = await this.getBreaches();
    const auditLogs = (await this.getAuditLogs()).reverse();

    const payload: BackupPayload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      hospitalName: settings.hospitalName,
      settings,
      users,
      patients,
      templates,
      consents,
      rightsRequests,
      breaches,
      auditLogs,
    };

    const encrypted = await encryptWithPassphrase(payload, passphrase);
    await this.saveSettings({ ...settings, lastBackupAt: payload.exportedAt }, false);
    await this.appendAudit('backup', 'system', 'backup', `Created encrypted backup (${patients.length} patients, ${consents.length} consents)`);
    return JSON.stringify(encrypted, null, 2);
  }

  async restoreEncryptedBackup(fileText: string, passphrase: string, adminPin: string): Promise<void> {
    if (!this.session || this.session.user.role !== 'admin') {
      throw new Error('Admin role required to restore backups');
    }
    const parsed = JSON.parse(fileText);
    const payload = await decryptWithPassphrase<BackupPayload>(parsed, passphrase);
    if (payload.schemaVersion !== 1 || !payload.settings || !Array.isArray(payload.users)) {
      throw new Error('Invalid backup structure');
    }
    // Verify current admin PIN matches before overwriting keyring
    const adminOk = await verifyPin(adminPin, this.session.user.pinHash, this.session.user.salt);
    if (!adminOk) throw new Error('Current Admin PIN incorrect');

    const db = await getDb();
    const dek = this.session.dek;

    const clearStores = [
      'patients',
      'templates',
      'consents',
      'rightsRequests',
      'breaches',
      'auditLogs',
    ] as const;
    for (const store of clearStores) {
      await db.clear(store);
    }

    await db.put('settings', {
      id: 'default',
      data: { ...payload.settings, onboardingCompleted: true, lastBackupAt: payload.exportedAt },
    });

    for (const t of payload.templates) {
      await db.put('templates', { id: t.id, data: t });
    }
    for (const p of payload.patients) {
      await db.put('patients', { id: p.id, data: await encryptJson(p, dek) });
    }
    for (const c of payload.consents) {
      await db.put('consents', { id: c.id, data: await encryptJson(c, dek) });
    }
    for (const r of payload.rightsRequests) {
      await db.put('rightsRequests', { id: r.id, data: await encryptJson(r, dek) });
    }
    for (const b of payload.breaches) {
      await db.put('breaches', { id: b.id, data: await encryptJson(b, dek) });
    }
    for (const log of payload.auditLogs) {
      await db.put('auditLogs', { id: log.id, seq: log.seq, data: log });
    }

    await this.appendAudit(
      'restore',
      'system',
      'restore',
      `Restored backup from ${payload.exportedAt} (${payload.patients.length} patients, ${payload.consents.length} consents)`
    );
  }

  // --- Supabase Cloud Sync ---
  async syncPushToSupabase(settingsOverride?: HospitalSettings): Promise<{ ok: boolean; message: string; settings?: HospitalSettings }> {
    this.requireDek();
    const settings = settingsOverride || (await this.getSettings());
    const [users, patients, templates, consents, rightsRequests, breaches, auditLogs] = await Promise.all([
      this.getUsersPublic(),
      this.getPatients(),
      this.getTemplates(),
      this.getConsents(),
      this.getRightsRequests(),
      this.getBreaches(),
      this.getAuditLogs().then((a) => a.reverse()),
    ]);
    const res = await pushAllToSupabase(
      { settings, users, patients, templates, consents, rightsRequests, breaches, auditLogs },
      settings
    );
    if (!res.ok) return res;
    const updatedSettings = await this.saveSettings(
      { ...settings, supabaseLastSyncAt: new Date().toISOString() },
      false
    );
    await pushSingleSetting(updatedSettings).catch(() => {});
    await this.appendAudit('export', 'supabase', 'sync_push', res.message);
    return { ok: true, message: res.message, settings: updatedSettings };
  }

  async syncPullFromSupabase(settingsOverride?: HospitalSettings): Promise<{ ok: boolean; message: string; settings?: HospitalSettings }> {
    const dek = this.requireDek();
    const settings = settingsOverride || (await this.getSettings());
    const res = await pullAllFromSupabase(settings);
    if (!res.ok || !res.data) return { ok: false, message: res.message };

    const db = await getDb();
    for (const t of res.data.templates || []) {
      await db.put('templates', { id: t.id, data: t });
    }
    for (const p of res.data.patients || []) {
      await db.put('patients', { id: p.id, data: await encryptJson(p, dek) });
    }
    for (const c of res.data.consents || []) {
      await db.put('consents', { id: c.id, data: await encryptJson(c, dek) });
    }
    for (const r of res.data.rightsRequests || []) {
      await db.put('rightsRequests', { id: r.id, data: await encryptJson(r, dek) });
    }
    for (const b of res.data.breaches || []) {
      await db.put('breaches', { id: b.id, data: await encryptJson(b, dek) });
    }
    for (const log of res.data.auditLogs || []) {
      await db.put('auditLogs', { id: log.id, seq: log.seq, data: log });
    }

    const updatedSettings = await this.saveSettings(
      { ...settings, supabaseLastSyncAt: new Date().toISOString() },
      false
    );
    await this.appendAudit('edit', 'supabase', 'sync_pull', res.message);
    return { ok: true, message: res.message, settings: updatedSettings };
  }

  async getSupabaseUser(settingsOverride?: HospitalSettings): Promise<SupabaseAuthUser | null> {
    const settings = settingsOverride || (await this.getSettings());
    return getSupabaseAuthUser(settings);
  }

  async signInSupabase(
    email: string,
    password: string,
    settingsOverride?: HospitalSettings
  ): Promise<{ ok: boolean; message: string; user?: SupabaseAuthUser }> {
    const settings = settingsOverride || (await this.getSettings());
    const res = await signInSupabaseWithPassword(email, password, settings);
    if (res.ok && res.user) {
      await this.appendAudit('login', 'supabase_auth', res.user.id, `Supabase Auth connected: ${res.user.email}`);
    }
    return res;
  }

  async signOutSupabase(settingsOverride?: HospitalSettings): Promise<void> {
    const settings = settingsOverride || (await this.getSettings());
    const user = await getSupabaseAuthUser(settings);
    await signOutSupabase(settings);
    if (user) {
      await this.appendAudit('logout', 'supabase_auth', user.id, `Supabase Auth signed out: ${user.email}`);
    }
  }
}

export const repo = new LocalEncryptedRepository();
