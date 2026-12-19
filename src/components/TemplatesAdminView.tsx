import React, { useState } from 'react';
import { Copy, Edit3, History, Plus, Trash2 } from 'lucide-react';
import { ConsentTemplate, Language, PatientType, TemplateSection } from '../types';
import { useDict } from '../i18n/dictionary';
import { generateId } from '../services/crypto';
import { repo } from '../services/repository';
import { tLoc } from '../services/utils';
import { Field, Modal, btnPrimaryCls, btnSecondaryCls, inputCls } from './CommonUI';

interface TemplatesAdminViewProps {
  language: Language;
  templates: ConsentTemplate[];
  onChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const TemplatesAdminView: React.FC<TemplatesAdminViewProps> = ({
  language,
  templates,
  onChanged,
  onNotify,
}) => {
  const d = useDict(language);
  const [editing, setEditing] = useState<ConsentTemplate | null>(null);
  const [historyOf, setHistoryOf] = useState<ConsentTemplate | null>(null);
  const [changeNote, setChangeNote] = useState('Updated consent wording');

  const handleDuplicate = async (t: ConsentTemplate) => {
    const copy: ConsentTemplate = {
      ...t,
      id: generateId('tpl'),
      code: `${t.code}-COPY`,
      version: '1.0',
      title: {
        en: `${t.title.en} (Copy)`,
        gu: `${t.title.gu} (નકલ)`,
        hi: `${t.title.hi} (प्रति)`,
      },
      legalReviewStatus: 'pending',
      versionHistory: [],
      updatedAt: new Date().toISOString(),
    };
    await repo.saveTemplate(copy);
    await onChanged();
    onNotify(d.templates.duplicate + ' ✓');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await repo.saveTemplate(editing, changeNote || 'Admin edit');
    await onChanged();
    setEditing(null);
    onNotify(d.common.save + ' ✓');
  };

  const toggleMandatory = (pt: PatientType) => {
    if (!editing) return;
    const has = editing.mandatoryFor.includes(pt);
    setEditing({
      ...editing,
      mandatoryFor: has ? editing.mandatoryFor.filter((x) => x !== pt) : [...editing.mandatoryFor, pt],
    });
  };

  const addSection = () => {
    if (!editing) return;
    const sec: TemplateSection = {
      id: generateId('sec'),
      heading: { en: 'New Section', gu: 'નવો વિભાગ', hi: 'नया अनुभाग' },
      body: { en: '', gu: '', hi: '' },
    };
    setEditing({ ...editing, sections: [...editing.sections, sec] });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{d.templates.title}</h1>
        <button
          type="button"
          onClick={() => {
            const base = templates[0];
            if (!base) return;
            setChangeNote('Initial version');
            setEditing({
              ...base,
              id: generateId('tpl'),
              code: `TPL-${templates.length + 1}`,
              version: '1.0',
              title: { en: 'New Consent Form', gu: 'નવું સંમતિ ફોર્મ', hi: 'नया सहमति फ़ॉर्म' },
              legalReviewStatus: 'pending',
              mandatoryFor: [],
              sections: [{ id: generateId('sec'), heading: { en: 'Section 1', gu: 'વિભાગ 1', hi: 'अनुभाग 1' }, body: { en: '', gu: '', hi: '' } }],
              versionHistory: [],
            });
          }}
          className={btnPrimaryCls}
        >
          <Plus className="h-4 w-4" />
          {d.templates.addTemplate}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {templates.map((t) => (
          <div key={t.id} className="px-5 py-4 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.code} · {tLoc(t.title, language)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                v{t.version} · {d.common.effectiveDate}: {t.effectiveDate} · {t.retentionDays} {d.common.days} ·{' '}
                {d.common.legalReviewLabel}:{' '}
                <span className={t.legalReviewStatus === 'approved' ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                  {t.legalReviewStatus === 'approved' ? d.common.legalApproved : d.common.legalPending}
                </span>
                {t.mandatoryFor.length > 0 && ` · Mandatory: ${t.mandatoryFor.join(', ')}`}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => { setChangeNote('Updated wording / settings'); setEditing(JSON.parse(JSON.stringify(t))); }}
                className={btnSecondaryCls}
              >
                <Edit3 className="h-3.5 w-3.5" />
                {d.common.edit}
              </button>
              <button type="button" onClick={() => handleDuplicate(t)} className={btnSecondaryCls}>
                <Copy className="h-3.5 w-3.5" />
                {d.templates.duplicate}
              </button>
              <button type="button" onClick={() => setHistoryOf(t)} className={btnSecondaryCls}>
                <History className="h-3.5 w-3.5" />
                v{t.version}
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <Modal title={`${d.templates.editTemplate}: ${editing.code}`} onClose={() => setEditing(null)} maxWidth="max-w-3xl">
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Code" required>
                <input className={inputCls} value={editing.code} onChange={(e) => setEditing({ ...editing, code: e.target.value })} required />
              </Field>
              <Field label={d.templates.retentionDays} required>
                <input className={inputCls} type="number" min={30} value={editing.retentionDays} onChange={(e) => setEditing({ ...editing, retentionDays: Number(e.target.value) })} required />
              </Field>
              <Field label="Title (EN)" required>
                <input className={inputCls} value={editing.title.en} onChange={(e) => setEditing({ ...editing, title: { ...editing.title, en: e.target.value } })} required />
              </Field>
              <Field label="Title (GU)">
                <input className={inputCls} value={editing.title.gu} onChange={(e) => setEditing({ ...editing, title: { ...editing.title, gu: e.target.value } })} />
              </Field>
              <Field label="Title (HI)">
                <input className={inputCls} value={editing.title.hi} onChange={(e) => setEditing({ ...editing, title: { ...editing.title, hi: e.target.value } })} />
              </Field>
              <Field label={d.templates.legalStatus}>
                <select
                  className={inputCls}
                  value={editing.legalReviewStatus}
                  onChange={(e) => setEditing({ ...editing, legalReviewStatus: e.target.value as 'pending' | 'approved' })}
                >
                  <option value="pending">{d.common.legalPending}</option>
                  <option value="approved">{d.common.legalApproved}</option>
                </select>
              </Field>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">{d.templates.mandatoryFor}</span>
              <div className="flex flex-wrap gap-3">
                {(['OP', 'IP', 'OT', 'Emergency'] as PatientType[]).map((pt) => (
                  <label key={pt} className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input type="checkbox" checked={editing.mandatoryFor.includes(pt)} onChange={() => toggleMandatory(pt)} className="h-4 w-4 accent-hlg-blue" />
                    {pt}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Sections</span>
                <button type="button" onClick={addSection} className="text-xs font-semibold text-hlg-blue dark:text-blue-300">+ {d.templates.addSection}</button>
              </div>
              {editing.sections.map((sec, idx) => (
                <div key={sec.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      className={inputCls}
                      value={sec.heading[language]}
                      onChange={(e) => {
                        const next = [...editing.sections];
                        next[idx] = { ...sec, heading: { ...sec.heading, [language]: e.target.value } };
                        setEditing({ ...editing, sections: next });
                      }}
                    />
                    {editing.sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setEditing({ ...editing, sections: editing.sections.filter((_, i) => i !== idx) })}
                        className="p-2 text-hlg-red"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <textarea
                    className={`${inputCls} min-h-[68px]`}
                    value={sec.body[language]}
                    onChange={(e) => {
                      const next = [...editing.sections];
                      next[idx] = { ...sec, body: { ...sec.body, [language]: e.target.value } };
                      setEditing({ ...editing, sections: next });
                    }}
                  />
                </div>
              ))}
            </div>

            <Field label={d.templates.changeNote} required>
              <input className={inputCls} value={changeNote} onChange={(e) => setChangeNote(e.target.value)} required />
            </Field>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className={btnSecondaryCls}>{d.common.cancel}</button>
              <button type="submit" className={btnPrimaryCls}>{d.common.save}</button>
            </div>
          </form>
        </Modal>
      )}

      {historyOf && (
        <Modal title={`${d.templates.versionHistory}: ${historyOf.code}`} onClose={() => setHistoryOf(null)}>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {(historyOf.versionHistory || []).map((v, i) => (
              <div key={i} className="py-3 text-xs">
                <div className="font-bold text-slate-900 dark:text-slate-100">v{v.version} · {v.effectiveDate} · {v.editedBy}</div>
                <div className="text-slate-600 dark:text-slate-400 mt-0.5">{v.changeNote}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
};
