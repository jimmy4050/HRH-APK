import React, { useRef, useState } from 'react';
import { HardDriveDownload, Upload } from 'lucide-react';
import { HospitalSettings, Language, UserRecord } from '../types';
import { useDict } from '../i18n/dictionary';
import { repo } from '../services/repository';
import { downloadBlob, formatDateTime } from '../services/utils';
import { Field, btnAccentCls, btnPrimaryCls, inputCls } from './CommonUI';

interface BackupRestoreViewProps {
  user: UserRecord;
  settings: HospitalSettings;
  language: Language;
  onRestored: () => Promise<void>;
  onSettingsUpdated: (s: HospitalSettings) => void;
  onNotify: (msg: string) => void;
}

export const BackupRestoreView: React.FC<BackupRestoreViewProps> = ({
  user,
  settings,
  language,
  onRestored,
  onSettingsUpdated,
  onNotify,
}) => {
  const d = useDict(language);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [restorePass, setRestorePass] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleExport = async () => {
    setError('');
    if (pass.length < 6 || pass !== pass2) {
      setError(d.backup.passphraseError);
      return;
    }
    setBusy(true);
    try {
      const text = await repo.createEncryptedBackup(pass);
      downloadBlob(
        new Blob([text], { type: 'application/json' }),
        `hlg-consent-backup-${new Date().toISOString().slice(0, 10)}.hlgbackup`
      );
      const updated = await repo.getSettings();
      onSettingsUpdated(updated);
      setPass('');
      setPass2('');
      onNotify(d.backup.backupSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Backup failed');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreFile = async (file: File) => {
    setError('');
    if (user.role !== 'admin') {
      setError(d.backup.adminOnlyRestore);
      return;
    }
    if (!restorePass || !adminPin) {
      setError(d.common.required);
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      await repo.restoreEncryptedBackup(text, restorePass, adminPin);
      await onRestored();
      setRestorePass('');
      setAdminPin('');
      onNotify(d.backup.restoreSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.backup.title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{d.backup.subtitle}</p>
        <p className="text-xs font-semibold text-hlg-blue dark:text-blue-300 mt-2">
          {d.backup.lastBackup}: {settings.lastBackupAt ? formatDateTime(settings.lastBackupAt, language) : d.backup.never}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{d.backup.exportBackup}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={d.backup.passphrase} required>
            <input className={inputCls} type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
          </Field>
          <Field label={d.backup.confirmPassphrase} required>
            <input className={inputCls} type="password" value={pass2} onChange={(e) => setPass2(e.target.value)} />
          </Field>
        </div>
        <button type="button" disabled={busy} onClick={handleExport} className={btnPrimaryCls}>
          <HardDriveDownload className="h-4 w-4" />
          {d.backup.exportBackup}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">{d.backup.restoreBackup}</h2>
        <p className="text-xs text-hlg-red">{d.backup.restoreWarning}</p>
        {user.role !== 'admin' ? (
          <p className="text-xs text-slate-500">{d.backup.adminOnlyRestore}</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label={d.backup.passphrase} required>
                <input className={inputCls} type="password" value={restorePass} onChange={(e) => setRestorePass(e.target.value)} />
              </Field>
              <Field label={d.auth.pin} required>
                <input className={inputCls} type="password" value={adminPin} onChange={(e) => setAdminPin(e.target.value)} />
              </Field>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".hlgbackup,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleRestoreFile(f);
                e.target.value = '';
              }}
            />
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className={btnAccentCls}>
              <Upload className="h-4 w-4" />
              {d.backup.restoreBackup}
            </button>
          </>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-hlg-red/30 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-sm font-medium text-hlg-red">
          {error}
        </div>
      )}
    </div>
  );
};
