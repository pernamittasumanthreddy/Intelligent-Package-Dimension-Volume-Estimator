import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Languages, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { LanguageCode, SUPPORTED_LANGUAGES } from '../../i18n/translations';
import { SHIPPING_GLOSSARY, translateShippingText } from '../../i18n/labelTranslator';
import { useToast } from '../../hooks/useToast';

export const TranslatorPage: React.FC = () => {
  const { toast } = useToast();
  const [fromLang, setFromLang] = useState<LanguageCode>('en');
  const [toLang, setToLang] = useState<LanguageCode>('hi');
  const [inputText, setInputText] = useState('Fragile — glass inside\nHandle with care\nThis side up\nKeep dry');
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => translateShippingText(inputText, fromLang, toLang),
    [inputText, fromLang, toLang]
  );

  const handleSwap = () => {
    const prevResult = result.translatedText;
    setFromLang(toLang);
    setToLang(fromLang);
    if (prevResult) setInputText(prevResult);
  };

  const handleCopy = async () => {
    if (!result.translatedText) return;
    try {
      await navigator.clipboard.writeText(result.translatedText);
      setCopied(true);
      toast('Translated label text copied!', 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast('Clipboard unavailable in this browser context.', 'warning');
    }
  };

  const appendPhrase = (phrase: string) => {
    setInputText((prev) => (prev.trim() ? `${prev.trim()}\n${phrase}` : phrase));
  };

  return (
    <DashboardLayout
      title="Shipping Label & Note Translator"
      subtitle="100% local offline translator for multilingual packaging warnings, customs labels, and handling instructions."
    >
      <div className="space-y-6">
        {/* Controls */}
        <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                  Source Language
                </label>
                <select
                  aria-label="Source Language"
                  value={fromLang}
                  onChange={(e) => setFromLang(e.target.value as LanguageCode)}
                  className="rounded-xl border border-ivory-300 bg-ivory px-4 py-2 text-sm font-semibold text-charcoal focus:border-industrial focus:outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label} ({l.nativeLabel})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleSwap}
                title="Swap languages"
                aria-label="Swap languages"
                className="mt-4 rounded-xl border border-ivory-300 bg-ivory p-2.5 text-charcoal hover:border-industrial hover:text-industrial transition-colors"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                  Target Language
                </label>
                <select
                  aria-label="Target Language"
                  value={toLang}
                  onChange={(e) => setToLang(e.target.value as LanguageCode)}
                  className="rounded-xl border border-ivory-300 bg-ivory px-4 py-2 text-sm font-semibold text-charcoal focus:border-industrial focus:outline-none"
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label} ({l.nativeLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-ivory px-3.5 py-1.5 text-xs font-semibold text-charcoal">
              <Sparkles className="h-3.5 w-3.5 text-industrial" />
              {result.matchedPhrases} glossary phrase{result.matchedPhrases === 1 ? '' : 's'} matched locally
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1.5">
                Original Label / Notes
              </label>
              <textarea
                rows={6}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type or select common shipping instructions..."
                className="w-full rounded-2xl border border-ivory-300 bg-ivory p-4 text-sm text-charcoal focus:border-industrial focus:outline-none resize-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-industrial">
                  Translated Label Output
                </label>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-charcoal hover:text-industrial"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div
                data-testid="translated-output"
                className="min-h-[156px] w-full rounded-2xl border border-charcoal-700 bg-charcoal p-4 text-sm text-ivory whitespace-pre-line leading-relaxed shadow-inner"
              >
                {result.translatedText || 'Translation will appear here...'}
              </div>
            </div>
          </div>

          {result.untranslatedTerms.length > 0 && (
            <p className="mt-3 text-xs text-mutedgrey-dark">
              Custom text preserved verbatim (no external translation APIs used):{' '}
              <span className="font-mono text-charcoal">{result.untranslatedTerms.join(', ')}</span>
            </p>
          )}
        </div>

        {/* Quick Phrase Chips */}
        <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-charcoal mb-4">
            <Languages className="h-4 w-4 text-industrial" />
            Quick Logistics Phrase Glossary ({fromLang.toUpperCase()} → {toLang.toUpperCase()})
          </div>
          <div className="flex flex-wrap gap-2">
            {SHIPPING_GLOSSARY.map((entry) => (
              <button
                key={entry.en}
                type="button"
                onClick={() => appendPhrase(entry[fromLang])}
                className="rounded-xl border border-ivory-300 bg-ivory px-3 py-1.5 text-xs font-medium text-charcoal hover:border-industrial hover:bg-industrial-soft transition-colors"
              >
                + {entry[fromLang]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
