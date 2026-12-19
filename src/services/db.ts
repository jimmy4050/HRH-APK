import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { EncryptedEnvelope } from '../types';

export interface WrappedKeyRecord {
  userId: string;
  salt: string;
  envelope: EncryptedEnvelope;
}

export interface StoredRecord {
  id: string;
  data: unknown; // EncryptedEnvelope when encrypted, or plain object for non-PII tables
}

interface HlgDbSchema extends DBSchema {
  meta: {
    key: string;
    value: { key: string; value: unknown };
  };
  settings: {
    key: string;
    value: { id: string; data: unknown };
  };
  users: {
    key: string;
    value: { id: string; username: string; data: unknown };
    indexes: { 'by-username': string };
  };
  patients: {
    key: string;
    value: StoredRecord;
  };
  templates: {
    key: string;
    value: StoredRecord;
  };
  consents: {
    key: string;
    value: StoredRecord;
  };
  rightsRequests: {
    key: string;
    value: StoredRecord;
  };
  breaches: {
    key: string;
    value: StoredRecord;
  };
  auditLogs: {
    key: string;
    value: { id: string; seq: number; data: unknown };
    indexes: { 'by-seq': number };
  };
}

let dbPromise: Promise<IDBPDatabase<HlgDbSchema>> | null = null;

export const DB_NAME = 'hlg_rotary_consent_db';
export const DB_VERSION = 1;

export function getDb(): Promise<IDBPDatabase<HlgDbSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<HlgDbSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('users')) {
          const users = db.createObjectStore('users', { keyPath: 'id' });
          users.createIndex('by-username', 'username', { unique: true });
        }
        if (!db.objectStoreNames.contains('patients')) {
          db.createObjectStore('patients', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('templates')) {
          db.createObjectStore('templates', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('consents')) {
          db.createObjectStore('consents', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('rightsRequests')) {
          db.createObjectStore('rightsRequests', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('breaches')) {
          db.createObjectStore('breaches', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('auditLogs')) {
          const logs = db.createObjectStore('auditLogs', { keyPath: 'id' });
          logs.createIndex('by-seq', 'seq', { unique: true });
        }
      },
    });
  }
  return dbPromise;
}
