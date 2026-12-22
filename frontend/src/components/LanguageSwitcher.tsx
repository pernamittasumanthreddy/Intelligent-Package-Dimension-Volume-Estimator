import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageSwitcherProps {
  theme?: 'dark' | 'light';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ theme = 'light' }) => {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const buttonCls =
    theme === 'dark'
      ? 'border-white/15 bg-white/5 text-ivory hover:border-industrial'
      : 'border-ivory-300 bg-white text-charcoal hover:border-industrial';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Select language"
        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${buttonCls}`}
      >
        <Globe className="h-3.5 w-3.5 text-industrial" />
        <span className="num-mono">{current.short}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-40 rounded-2xl border border-ivory-300 bg-white p-1.5 shadow-panel-dark z-50">
          {SUPPORTED_LANGUAGES.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => {
                setLanguage(opt.code);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                opt.code === language
                  ? 'bg-industrial text-charcoal font-bold'
                  : 'text-charcoal hover:bg-ivory'
              }`}
            >
              <span>{opt.nativeLabel}</span>
              <span className="num-mono text-[10px] opacity-75">{opt.short}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
