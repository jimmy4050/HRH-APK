import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { ConsentStatus, Language, RightsRequestStatus } from '../types';
import { LANGUAGE_LABELS, useDict } from '../i18n/dictionary';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const BrandLogo: React.FC<{
  src?: string;
  alt?: string;
  className?: string;
}> = ({ src = '/hospital-logo.jpg', alt = 'Haria L G Rotary Hospital', className = 'h-9 w-auto' }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`inline-flex items-center justify-center rounded-lg bg-hlg-blue px-2.5 py-1 text-xs font-bold text-white ${className}`}>
        HLG
      </div>
    );
  }
  return (
    <img
      src={src || '/hospital-logo.jpg'}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain rounded ${className}`}
    />
  );
};

export const LanguageSwitcher: React.FC<{
  value: Language;
  onChange: (lang: Language) => void;
  compact?: boolean;
}> = ({ value, onChange, compact = false }) => {
  const langs: Language[] = ['en', 'gu', 'hi'];
  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800 p-0.5 shrink-0"
      role="group"
      aria-label="Language selector"
    >
      {langs.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => onChange(l)}
          className={`min-h-[34px] rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            value === l
              ? 'bg-hlg-blue text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700'
          }`}
        >
          {compact ? LANGUAGE_LABELS[l].code : LANGUAGE_LABELS[l].native}
        </button>
      ))}
    </div>
  );
};

export const PWAInstallButton: React.FC<{ lang: Language; className?: string }> = ({ lang, className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIos, setShowIos] = useState(false);
  const d = useDict(lang);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-hlg-blue px-3.5 py-2 text-xs font-semibold text-white hover:bg-hlg-blue-dark transition-colors whitespace-nowrap shrink-0 ${className}`}
      >
        <Download className="h-4 w-4" />
        {d.common.installApp}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIos(true)}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-hlg-blue/30 bg-hlg-blue-light dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-hlg-blue dark:text-blue-300 whitespace-nowrap shrink-0 ${className}`}
        >
          <Download className="h-3.5 w-3.5" />
          {d.common.installApp}
        </button>
        {showIos && (
          <Modal title={d.common.installIosTitle} onClose={() => setShowIos(false)}>
            <p className="text-sm text-slate-700 dark:text-slate-200">{d.common.installIosBody}</p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowIos(false)}
                className="min-h-[42px] rounded-lg bg-hlg-blue px-4 py-2 text-sm font-semibold text-white"
              >
                {d.common.close}
              </button>
            </div>
          </Modal>
        )}
      </>
    );
  }

  return null;
};

export const StatusLabel: React.FC<{
  status: ConsentStatus | RightsRequestStatus | 'investigating' | 'contained' | 'reported' | 'closed';
  lang: Language;
}> = ({ status, lang }) => {
  const d = useDict(lang);
  const colorMap: Record<string, string> = {
    signed: 'text-emerald-700 dark:text-emerald-400',
    resolved: 'text-emerald-700 dark:text-emerald-400',
    closed: 'text-emerald-700 dark:text-emerald-400',
    pending: 'text-amber-700 dark:text-amber-400',
    open: 'text-amber-700 dark:text-amber-400',
    in_progress: 'text-blue-700 dark:text-blue-400',
    contained: 'text-blue-700 dark:text-blue-400',
    reported: 'text-blue-700 dark:text-blue-400',
    withdrawn: 'text-hlg-red dark:text-red-400',
    emergency_pending: 'text-hlg-red dark:text-red-400',
    rejected: 'text-hlg-red dark:text-red-400',
    investigating: 'text-hlg-red dark:text-red-400',
    expired: 'text-slate-500 dark:text-slate-400',
  };
  return (
    <span className={`text-xs font-semibold whitespace-nowrap ${colorMap[status] || 'text-slate-700 dark:text-slate-300'}`}>
      {d.status[status]}
    </span>
  );
};

export const Modal: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ title, onClose, children, maxWidth = 'max-w-lg' }) => (
  <div
    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-0 sm:p-4"
    role="dialog"
    aria-modal="true"
  >
    <div
      className={`w-full ${maxWidth} max-h-[92vh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl animate-fade-in`}
    >
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 shrink-0">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate pr-3">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="overflow-y-auto px-5 py-4">{children}</div>
    </div>
  </div>
);

export const Field: React.FC<{
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, required, hint, children }) => (
  <label className="block space-y-1">
    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
      {label}
      {required && <span className="ml-0.5 text-hlg-red">*</span>}
    </span>
    {children}
    {hint && <span className="block text-[11px] text-slate-500 dark:text-slate-400">{hint}</span>}
  </label>
);

export const inputCls =
  'w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-hlg-blue focus:ring-1 focus:ring-hlg-blue transition-colors';

export const btnPrimaryCls =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-hlg-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-hlg-blue-dark active:scale-[0.99] transition whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none';

export const btnAccentCls =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-hlg-red px-4 py-2.5 text-sm font-semibold text-white hover:bg-hlg-red-dark active:scale-[0.99] transition whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none';

export const btnSecondaryCls =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 transition whitespace-nowrap disabled:opacity-50';
