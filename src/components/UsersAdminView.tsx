import React, { useState } from 'react';
import { KeyRound, UserPlus } from 'lucide-react';
import { Language, UserRecord, UserRole } from '../types';
import { useDict } from '../i18n/dictionary';
import { repo } from '../services/repository';
import { Field, Modal, btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

interface UsersAdminViewProps {
  language: Language;
  users: UserRecord[];
  onChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const ROLES: UserRole[] = ['admin', 'front_desk', 'nurse', 'doctor', 'dpo', 'medical_records'];

export const UsersAdminView: React.FC<UsersAdminViewProps> = ({
  language,
  users,
  onChanged,
  onNotify,
}) => {
  const d = useDict(language);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ fullName: '', username: '', role: 'nurse' as UserRole, department: 'Ward', pin: '' });
  const [resetTarget, setResetTarget] = useState<UserRecord | null>(null);
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.pin.length < 4) {
      setError(d.auth.pinLengthError);
      return;
    }
    try {
      await repo.createUser(form);
      await onChanged();
      setShowAdd(false);
      setForm({ fullName: '', username: '', role: 'nurse', department: 'Ward', pin: '' });
      onNotify(d.common.save + ' ✓');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    }
  };

  const handleToggleActive = async (u: UserRecord) => {
    await repo.setUserActive(u.id, !u.active);
    await onChanged();
    onNotify(d.common.save + ' ✓');
  };

  const handleResetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || newPin.length < 4) {
      setError(d.auth.pinLengthError);
      return;
    }
    await repo.resetUserPin(resetTarget.id, newPin);
    await onChanged();
    setResetTarget(null);
    setNewPin('');
    onNotify(d.users.pinUpdated);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.users.title}</h1>
        <button type="button" onClick={() => setShowAdd(true)} className={btnPrimaryCls}>
          <UserPlus className="h-4 w-4" />
          {d.users.addUser}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {users.map((u) => (
          <div key={u.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {u.fullName}{' '}
                <span className={`text-xs font-semibold ml-1.5 ${u.active ? 'text-emerald-700' : 'text-hlg-red'}`}>
                  · {u.active ? d.users.active : d.users.disabled}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                @{u.username} · {d.roles[u.role]} · {u.department}
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setError(''); setResetTarget(u); }} className={btnSecondaryCls}>
                <KeyRound className="h-3.5 w-3.5" />
                {d.users.resetPin}
              </button>
              <button type="button" onClick={() => handleToggleActive(u)} className={btnSecondaryCls}>
                {u.active ? d.users.disabled : d.users.active}
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <Modal title={d.users.addUser} onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} className="space-y-3.5">
            <Field label={d.users.fullName} required>
              <input className={inputCls} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            </Field>
            <Field label={d.users.username} required>
              <input className={inputCls} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.replace(/\s+/g, '') })} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={d.users.role} required>
                <select className={inputCls} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}>
                  {ROLES.map((r) => <option key={r} value={r}>{d.roles[r]}</option>)}
                </select>
              </Field>
              <Field label={d.users.department}>
                <input className={inputCls} value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </Field>
            </div>
            <Field label={d.users.newPin} required>
              <input className={inputCls} type="password" value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} required />
            </Field>
            {error && <p className="text-xs text-hlg-red font-semibold">{error}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className={btnSecondaryCls}>{d.common.cancel}</button>
              <button type="submit" className={btnPrimaryCls}>{d.common.save}</button>
            </div>
          </form>
        </Modal>
      )}

      {resetTarget && (
        <Modal title={`${d.users.resetPin}: ${resetTarget.username}`} onClose={() => setResetTarget(null)}>
          <form onSubmit={handleResetPin} className="space-y-3.5">
            <Field label={d.users.newPin} required>
              <input className={inputCls} type="password" value={newPin} onChange={(e) => setNewPin(e.target.value)} required />
            </Field>
            {error && <p className="text-xs text-hlg-red font-semibold">{error}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetTarget(null)} className={btnSecondaryCls}>{d.common.cancel}</button>
              <button type="submit" className={btnPrimaryCls}>{d.common.save}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
