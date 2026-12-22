import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import { translateShippingText } from '../i18n/labelTranslator';
import { LanguageSwitcher } from '../components/LanguageSwitcher';

const SampleTranslatedHeading = () => {
  const { t } = useLanguage();
  return <h1>{t('hero.titleLine1')}</h1>;
};

describe('Multi-language i18n and local label translator', () => {
  it('translates shipping phrases across EN, HI, ES, and FR offline', () => {
    const toHi = translateShippingText('Handle with care\nKeep dry', 'en', 'hi');
    expect(toHi.translatedText).toContain('सावधानी से संभालें');
    expect(toHi.translatedText).toContain('सूखा रखें');
    expect(toHi.matchedPhrases).toBe(2);

    const toEs = translateShippingText('Do not stack', 'en', 'es');
    expect(toEs.translatedText).toBe('No apilar');

    const toFr = translateShippingText('Heavy package', 'en', 'fr');
    expect(toFr.translatedText).toBe('Colis lourd');

    const toTe = translateShippingText('Keep dry', 'en', 'te');
    expect(toTe.translatedText).toBe('పొడిగా ఉంచండి');

    const toTa = translateShippingText('Do not stack', 'en', 'ta');
    expect(toTa.translatedText).toBe('மேலே அடுக்க வேண்டாம்');

    const toDe = translateShippingText('Heavy package', 'en', 'de');
    expect(toDe.translatedText).toBe('Schweres Paket');

    const toAr = translateShippingText('Handle with care', 'en', 'ar');
    expect(toAr.translatedText).toBe('تعامل بعناية');
  });

  it('sets RTL document direction when Arabic is selected', () => {
    localStorage.clear();
    render(
      <LanguageProvider>
        <LanguageSwitcher theme="dark" />
        <SampleTranslatedHeading />
      </LanguageProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Select language/i }));
    fireEvent.click(screen.getByText('العربية'));
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByText('كل طرد.')).toBeInTheDocument();
  });

  it('preserves unknown custom notes verbatim', () => {
    const res = translateShippingText('Order #99812 — Dock B', 'en', 'es');
    expect(res.translatedText).toBe('Order #99812 — Dock B');
    expect(res.untranslatedTerms).toContain('Order #99812 — Dock B');
  });

  it('switches UI language via LanguageSwitcher', () => {
    localStorage.clear();
    render(
      <LanguageProvider>
        <LanguageSwitcher theme="dark" />
        <SampleTranslatedHeading />
      </LanguageProvider>
    );
    expect(screen.getByText('Every Package.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Select language/i }));
    fireEvent.click(screen.getByText('Español'));
    expect(screen.getByText('Cada Paquete.')).toBeInTheDocument();
  });
});
