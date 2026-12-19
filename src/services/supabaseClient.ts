import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  AuditLogEntry,
  BreachIncident,
  ConsentRecord,
  ConsentTemplate,
  HospitalSettings,
  Patient,
  RightsRequest,
  UserRecord,
} from '../types';

export interface SupabaseRuntimeConfig {
  url: string;
  anonKey: string;
  source: 'env' | 'settings' | 'none';
}

export function getEnvSupabaseConfig(): { url: string; anonKey: string } {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
  return { url, anonKey };
}

export function resolveSupabaseConfig(settings?: HospitalSettings | null): SupabaseRuntimeConfig {
  const sUrl = settings?.supabaseUrl?.trim() || '';
  const sKey = settings?.supabaseAnonKey?.trim() || '';
  if (sUrl && sKey) {
    return { url: sUrl, anonKey: sKey, source: 'settings' };
  }
  const env = getEnvSupabaseConfig();
  if (env.url && env.anonKey) {
    return { url: env.url, anonKey: env.anonKey, source: 'env' };
  }
  return { url: '', anonKey: '', source: 'none' };
}

export function validateSupabaseConfig(url: string, anonKey: string): string | null {
  if (!url.trim() || !anonKey.trim()) {
    return 'Enter both Supabase Project URL and public anon/publishable key.';
  }
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      return 'Supabase URL must use https://';
    }
  } catch {
    return 'Invalid Supabase Project URL format.';
  }
  // Guardrail against accidentally pasting a privileged service_role JWT into browser settings
  try {
    const parts = anonKey.trim().split('.');
    if (parts.length === 3) {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (payload?.role === 'service_role') {
        return 'Never use a service_role key in the browser. Use the public anon/publishable key instead.';
      }
    }
  } catch {
    // Non-JWT publishable keys (sb_publishable_*) are valid
  }
  return null;
}

// In-memory storage adapter so Supabase Auth JWTs auto-refresh during an active
// session without ever persisting bearer tokens to localStorage/sessionStorage.
const memoryAuthStorage = new Map<string, string>();
const inMemoryStorageAdapter = {
  getItem: (key: string) => memoryAuthStorage.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memoryAuthStorage.set(key, value);
  },
  removeItem: (key: string) => {
    memoryAuthStorage.delete(key);
  },
};

export interface SupabaseAuthUser {
  id: string;
  email: string;
  role?: string;
}

function formatSupabaseError(prefix: string, err: { code?: string; message: string }): string {
  if (err.code === '42P01' || /relation .* does not exist/i.test(err.message)) {
    return 'Connected to Supabase, but tables are missing. Run supabase/schema.sql in your SQL Editor.';
  }
  if (err.code === '42501' || /row-level security policy|permission denied/i.test(err.message)) {
    return `${prefix}: Blocked by Row Level Security (RLS). Sign in with your Supabase Auth email and password first.`;
  }
  return `${prefix}: ${err.message}`;
}

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

function createClientWithMemoryAuth(url: string, anonKey: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: 'hlg_sb_auth_v1',
      storage: inMemoryStorageAdapter,
    },
  });
}

export function getSupabaseClient(settings?: HospitalSettings | null): SupabaseClient | null {
  const cfg = resolveSupabaseConfig(settings);
  if (cfg.source === 'none') return null;
  if (validateSupabaseConfig(cfg.url, cfg.anonKey)) return null;
  const cacheToken = `${cfg.url}::${cfg.anonKey}`;
  if (cachedClient && cachedKey === cacheToken) {
    return cachedClient;
  }
  memoryAuthStorage.clear();
  cachedClient = createClientWithMemoryAuth(cfg.url, cfg.anonKey);
  cachedKey = cacheToken;
  return cachedClient;
}

export async function getSupabaseAuthUser(
  settings?: HospitalSettings | null
): Promise<SupabaseAuthUser | null> {
  const client = getSupabaseClient(settings);
  if (!client) return null;
  const { data } = await client.auth.getSession();
  const user = data.session?.user;
  if (!user || !user.email) return null;
  const role =
    typeof user.app_metadata?.role === 'string' ? user.app_metadata.role : undefined;
  return { id: user.id, email: user.email, role };
}

export async function signInSupabaseWithPassword(
  email: string,
  password: string,
  settings?: HospitalSettings | null
): Promise<{ ok: boolean; message: string; user?: SupabaseAuthUser }> {
  const trimmedEmail = email.trim().toLowerCase();
  if (!trimmedEmail || !password) {
    return { ok: false, message: 'Enter both Supabase email and password.' };
  }
  const client = getSupabaseClient(settings);
  if (!client) {
    return { ok: false, message: 'Configure a valid Supabase Project URL and public anon/publishable key first.' };
  }
  if (!navigator.onLine) {
    return { ok: false, message: 'Device is offline. Cloud Auth requires an internet connection.' };
  }
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    if (error || !data.user) {
      return { ok: false, message: error?.message || 'Supabase sign-in failed.' };
    }
    const role =
      typeof data.user.app_metadata?.role === 'string'
        ? data.user.app_metadata.role
        : undefined;
    return {
      ok: true,
      message: `Signed into Supabase Auth as ${data.user.email || trimmedEmail}.`,
      user: { id: data.user.id, email: data.user.email || trimmedEmail, role },
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error signing into Supabase.',
    };
  }
}

export async function signOutSupabase(settings?: HospitalSettings | null): Promise<void> {
  const client = getSupabaseClient(settings) ?? cachedClient;
  memoryAuthStorage.clear();
  if (!client) return;
  try {
    await client.auth.signOut({ scope: 'local' });
  } catch {
    // ignore network errors when clearing session on logout/auto-lock
  }
}

export async function testSupabaseConnection(
  url: string,
  anonKey: string
): Promise<{ ok: boolean; message: string }> {
  const validationErr = validateSupabaseConfig(url, anonKey);
  if (validationErr) return { ok: false, message: validationErr };
  try {
    const trimmedUrl = url.trim();
    const trimmedKey = anonKey.trim();
    const cacheToken = `${trimmedUrl}::${trimmedKey}`;
    const client =
      cachedClient && cachedKey === cacheToken
        ? cachedClient
        : createClientWithMemoryAuth(trimmedUrl, trimmedKey);
    const { data: sessionData } = await client.auth.getSession();
    const { error } = await client.from('hlg_settings').select('id').limit(1);
    if (error) {
      return { ok: false, message: formatSupabaseError('Connection failed', error) };
    }
    if (sessionData.session?.user?.email) {
      return {
        ok: true,
        message: `Connected & authenticated as ${sessionData.session.user.email}.`,
      };
    }
    return {
      ok: true,
      message: 'Reachable (not signed into Supabase Auth yet — sign in below to satisfy RLS policies).',
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error reaching Supabase.',
    };
  }
}

export interface FullSyncDataset {
  settings: HospitalSettings;
  users: UserRecord[];
  patients: Patient[];
  templates: ConsentTemplate[];
  consents: ConsentRecord[];
  rightsRequests: RightsRequest[];
  breaches: BreachIncident[];
  auditLogs: AuditLogEntry[];
}

export async function pushSingleSetting(settings: HospitalSettings): Promise<void> {
  if (!settings.supabaseSyncEnabled || !navigator.onLine) return;
  const client = getSupabaseClient(settings);
  if (!client) return;
  // Strip local-only credentials before syncing hospital profile JSON
  const safeSettings = { ...settings, supabaseAnonKey: '' };
  await client.from('hlg_settings').upsert({
    id: safeSettings.id,
    hospital_name: safeSettings.hospitalName,
    dpo_email: safeSettings.dpoEmail,
    data: safeSettings,
    updated_at: new Date().toISOString(),
  });
}

export async function pushPatient(patient: Patient, settings: HospitalSettings): Promise<void> {
  if (!settings.supabaseSyncEnabled || !navigator.onLine) return;
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.from('hlg_patients').upsert({
    id: patient.id,
    uhid: patient.uhid,
    patient_name: patient.name,
    patient_type: patient.patientType,
    department: patient.department || null,
    ot_date: patient.otDate || null,
    is_minor: !!patient.isMinor,
    data: patient,
    updated_at: new Date().toISOString(),
  });
}

export async function pushTemplate(tpl: ConsentTemplate, settings: HospitalSettings): Promise<void> {
  if (!settings.supabaseSyncEnabled || !navigator.onLine) return;
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.from('hlg_templates').upsert({
    id: tpl.id,
    code: tpl.code,
    version: tpl.version,
    category: tpl.category,
    legal_review_status: tpl.legalReviewStatus,
    active: tpl.active,
    data: tpl,
    updated_at: new Date().toISOString(),
  });
}

export async function pushConsent(rec: ConsentRecord, settings: HospitalSettings): Promise<void> {
  if (!settings.supabaseSyncEnabled || !navigator.onLine) return;
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.from('hlg_consents').upsert({
    id: rec.id,
    verification_id: rec.verificationId,
    patient_id: rec.patientId,
    patient_uhid: rec.patientUhid,
    template_id: rec.templateId,
    template_version: rec.templateVersion,
    language: rec.language,
    status: rec.status,
    sha256_hash: rec.sha256Hash || null,
    signed_at: rec.signedAt || null,
    review_due_at: rec.reviewDueAt || null,
    data: rec,
    updated_at: new Date().toISOString(),
  });
}

export async function pushRightsRequest(req: RightsRequest, settings: HospitalSettings): Promise<void> {
  if (!settings.supabaseSyncEnabled || !navigator.onLine) return;
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.from('hlg_rights_requests').upsert({
    id: req.id,
    reference_no: req.referenceNo,
    request_type: req.type,
    status: req.status,
    due_date: req.dueDate,
    data: req,
    updated_at: new Date().toISOString(),
  });
}

export async function pushBreach(item: BreachIncident, settings: HospitalSettings): Promise<void> {
  if (!settings.supabaseSyncEnabled || !navigator.onLine) return;
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.from('hlg_breaches').upsert({
    id: item.id,
    reference_no: item.referenceNo,
    severity: item.severity,
    status: item.status,
    incident_date: item.incidentDate,
    data: item,
    updated_at: new Date().toISOString(),
  });
}

export async function pushAuditEntry(entry: AuditLogEntry, settings: HospitalSettings): Promise<void> {
  if (!settings.supabaseSyncEnabled || !navigator.onLine) return;
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.from('hlg_audit_logs').insert({
    id: entry.id,
    seq: entry.seq,
    action: entry.action,
    actor: entry.username,
    entry_hash: entry.entryHash,
    prev_hash: entry.prevHash,
    created_at: entry.timestamp,
    data: entry,
  });
}

export async function deleteRemoteRecord(
  table: 'hlg_patients' | 'hlg_consents',
  id: string,
  settings: HospitalSettings
): Promise<void> {
  if (!settings.supabaseSyncEnabled || !navigator.onLine) return;
  const client = getSupabaseClient(settings);
  if (!client) return;
  await client.from(table).delete().eq('id', id);
}

export async function pushAllToSupabase(
  dataset: FullSyncDataset,
  settingsOverride?: HospitalSettings
): Promise<{ ok: boolean; message: string; counts?: Record<string, number> }> {
  const s = settingsOverride || dataset.settings;
  const client = getSupabaseClient(s);
  if (!client) {
    return { ok: false, message: 'Configure a valid Supabase URL and anon key first.' };
  }
  const safeSettings = { ...dataset.settings, supabaseAnonKey: '' };

  const ops = await Promise.all([
    client.from('hlg_settings').upsert({
      id: safeSettings.id,
      hospital_name: safeSettings.hospitalName,
      dpo_email: safeSettings.dpoEmail,
      data: safeSettings,
      updated_at: new Date().toISOString(),
    }),
    dataset.users.length > 0
      ? client.from('hlg_users').upsert(
          dataset.users.map((u) => ({
            id: u.id,
            username: u.username,
            full_name: u.fullName,
            role: u.role,
            active: u.active,
            data: u,
          }))
        )
      : Promise.resolve({ error: null }),
    dataset.patients.length > 0
      ? client.from('hlg_patients').upsert(
          dataset.patients.map((p) => ({
            id: p.id,
            uhid: p.uhid,
            patient_name: p.name,
            patient_type: p.patientType,
            department: p.department || null,
            ot_date: p.otDate || null,
            is_minor: !!p.isMinor,
            data: p,
          }))
        )
      : Promise.resolve({ error: null }),
    dataset.templates.length > 0
      ? client.from('hlg_templates').upsert(
          dataset.templates.map((t) => ({
            id: t.id,
            code: t.code,
            version: t.version,
            category: t.category,
            legal_review_status: t.legalReviewStatus,
            active: t.active,
            data: t,
          }))
        )
      : Promise.resolve({ error: null }),
    dataset.consents.length > 0
      ? client.from('hlg_consents').upsert(
          dataset.consents.map((c) => ({
            id: c.id,
            verification_id: c.verificationId,
            patient_id: c.patientId,
            patient_uhid: c.patientUhid,
            template_id: c.templateId,
            template_version: c.templateVersion,
            language: c.language,
            status: c.status,
            sha256_hash: c.sha256Hash || null,
            signed_at: c.signedAt || null,
            review_due_at: c.reviewDueAt || null,
            data: c,
          }))
        )
      : Promise.resolve({ error: null }),
    dataset.rightsRequests.length > 0
      ? client.from('hlg_rights_requests').upsert(
          dataset.rightsRequests.map((r) => ({
            id: r.id,
            reference_no: r.referenceNo,
            request_type: r.type,
            status: r.status,
            due_date: r.dueDate,
            data: r,
          }))
        )
      : Promise.resolve({ error: null }),
    dataset.breaches.length > 0
      ? client.from('hlg_breaches').upsert(
          dataset.breaches.map((b) => ({
            id: b.id,
            reference_no: b.referenceNo,
            severity: b.severity,
            status: b.status,
            incident_date: b.incidentDate,
            data: b,
          }))
        )
      : Promise.resolve({ error: null }),
    dataset.auditLogs.length > 0
      ? client.from('hlg_audit_logs').upsert(
          dataset.auditLogs.map((a) => ({
            id: a.id,
            seq: a.seq,
            action: a.action,
            actor: a.username,
            entry_hash: a.entryHash,
            prev_hash: a.prevHash,
            created_at: a.timestamp,
            data: a,
          })),
          { onConflict: 'id', ignoreDuplicates: true }
        )
      : Promise.resolve({ error: null }),
  ]);

  const firstErr = ops.find((o) => o.error)?.error;
  if (firstErr) {
    return { ok: false, message: formatSupabaseError('Sync failed', firstErr) };
  }

  return {
    ok: true,
    message: `Synced ${dataset.patients.length} patients and ${dataset.consents.length} consents to Supabase.`,
    counts: {
      patients: dataset.patients.length,
      consents: dataset.consents.length,
      templates: dataset.templates.length,
      requests: dataset.rightsRequests.length,
      breaches: dataset.breaches.length,
      auditLogs: dataset.auditLogs.length,
    },
  };
}

export async function pullAllFromSupabase(settings: HospitalSettings): Promise<{
  ok: boolean;
  message: string;
  data?: Partial<FullSyncDataset>;
}> {
  const client = getSupabaseClient(settings);
  if (!client) {
    return { ok: false, message: 'Configure a valid Supabase URL and anon key first.' };
  }
  const [pRes, tRes, cRes, rRes, bRes, aRes] = await Promise.all([
    client.from('hlg_patients').select('data'),
    client.from('hlg_templates').select('data'),
    client.from('hlg_consents').select('data'),
    client.from('hlg_rights_requests').select('data'),
    client.from('hlg_breaches').select('data'),
    client.from('hlg_audit_logs').select('data').order('seq', { ascending: true }),
  ]);

  const firstErr = [pRes, tRes, cRes, rRes, bRes, aRes].find((r) => r.error)?.error;
  if (firstErr) {
    return { ok: false, message: formatSupabaseError('Pull failed', firstErr) };
  }

  const patients = (pRes.data || []).map((r) => r.data as Patient);
  const templates = (tRes.data || []).map((r) => r.data as ConsentTemplate);
  const consents = (cRes.data || []).map((r) => r.data as ConsentRecord);
  const rightsRequests = (rRes.data || []).map((r) => r.data as RightsRequest);
  const breaches = (bRes.data || []).map((r) => r.data as BreachIncident);
  const auditLogs = (aRes.data || []).map((r) => r.data as AuditLogEntry);

  return {
    ok: true,
    message: `Pulled ${patients.length} patients and ${consents.length} consents from Supabase.`,
    data: { patients, templates, consents, rightsRequests, breaches, auditLogs },
  };
}
