import { EncryptedEnvelope } from '../types';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function randomHex(byteLen = 16): string {
  const buf = new Uint8Array(byteLen);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export function randomBase64(byteLen = 16): string {
  const buf = new Uint8Array(byteLen);
  crypto.getRandomValues(buf);
  return bytesToBase64(buf);
}

export async function sha256Hex(input: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(input));
  return bytesToHex(new Uint8Array(hash));
}

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map((v) => canonicalJson(v)).join(',') + ']';
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return (
    '{' +
    keys
      .filter((k) => obj[k] !== undefined)
      .map((k) => JSON.stringify(k) + ':' + canonicalJson(obj[k]))
      .join(',') +
    '}'
  );
}

export async function hashPin(pin: string, saltBase64?: string): Promise<{ hash: string; salt: string }> {
  const salt = saltBase64 ? base64ToBytes(saltBase64) : crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return {
    hash: bytesToBase64(new Uint8Array(derived)),
    salt: bytesToBase64(salt),
  };
}

export async function verifyPin(pin: string, expectedHash: string, saltBase64: string): Promise<boolean> {
  const { hash } = await hashPin(pin, saltBase64);
  if (hash.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) {
    diff |= hash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}

export async function deriveAesKeyFromSecret(secret: string, saltBase64: string): Promise<CryptoKey> {
  const salt = base64ToBytes(saltBase64);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function generateRawDek(): Promise<CryptoKey> {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

export async function exportDekRaw(key: CryptoKey): Promise<string> {
  const raw = await crypto.subtle.exportKey('raw', key);
  return bytesToBase64(new Uint8Array(raw));
}

export async function importDekRaw(b64: string): Promise<CryptoKey> {
  const raw = base64ToBytes(b64);
  return crypto.subtle.importKey('raw', raw as BufferSource, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

export async function encryptJson<T>(data: T, key: CryptoKey): Promise<EncryptedEnvelope> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = encoder.encode(JSON.stringify(data));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return {
    v: 1,
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(ct)),
  };
}

export async function decryptJson<T>(envelope: EncryptedEnvelope, key: CryptoKey): Promise<T> {
  const iv = base64ToBytes(envelope.iv);
  const ct = base64ToBytes(envelope.ct);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    ct as BufferSource
  );
  return JSON.parse(decoder.decode(plain)) as T;
}

export function isEncryptedEnvelope(val: unknown): val is EncryptedEnvelope {
  return (
    typeof val === 'object' &&
    val !== null &&
    (val as EncryptedEnvelope).v === 1 &&
    typeof (val as EncryptedEnvelope).iv === 'string' &&
    typeof (val as EncryptedEnvelope).ct === 'string'
  );
}

export async function encryptWithPassphrase(data: unknown, passphrase: string): Promise<{
  format: 'HLG_ENCRYPTED_BACKUP';
  version: 1;
  salt: string;
  envelope: EncryptedEnvelope;
}> {
  const salt = randomBase64(16);
  const key = await deriveAesKeyFromSecret(passphrase, salt);
  const envelope = await encryptJson(data, key);
  return {
    format: 'HLG_ENCRYPTED_BACKUP',
    version: 1,
    salt,
    envelope,
  };
}

export async function decryptWithPassphrase<T>(
  backupFile: { format?: string; salt?: string; envelope?: EncryptedEnvelope },
  passphrase: string
): Promise<T> {
  if (backupFile.format !== 'HLG_ENCRYPTED_BACKUP' || !backupFile.salt || !backupFile.envelope) {
    throw new Error('Invalid backup file format');
  }
  const key = await deriveAesKeyFromSecret(passphrase, backupFile.salt);
  return decryptJson<T>(backupFile.envelope, key);
}

export function generateVerificationId(): string {
  const year = new Date().getFullYear();
  const token = randomHex(4).toUpperCase();
  return `HLG-${year}-${token}`;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${randomHex(4)}`;
}

export function calculateAge(dob: string): number {
  if (!dob) return 0;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return 0;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return Math.max(0, age);
}

export function maskMobile(mobile: string): string {
  if (!mobile) return '—';
  const digits = mobile.replace(/\s+/g, '');
  if (digits.length <= 4) return '****';
  return '••••••' + digits.slice(-4);
}

export function maskIdLast4(last4: string): string {
  if (!last4) return '****';
  return 'XXXX-XXXX-' + last4.slice(-4);
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  // Guard against spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
