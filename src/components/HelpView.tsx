import React from 'react';
import { HelpCircle } from 'lucide-react';
import { Language } from '../types';
import { useDict } from '../i18n/dictionary';

export const HelpView: React.FC<{ language: Language }> = ({ language }) => {
  const d = useDict(language);
  return (
    <div className="space-y-5 max-w-3xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <HelpCircle className="h-6 w-6 text-hlg-blue" />
          {d.help.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{d.help.intro}</p>
      </div>
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
        {d.help.steps.map((s, idx) => (
          <div key={idx} className="p-5">
            <h2 className="text-sm font-bold text-hlg-blue dark:text-blue-300">{s.title}</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
