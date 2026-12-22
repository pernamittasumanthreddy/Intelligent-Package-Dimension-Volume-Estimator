import { LanguageCode } from './translations';

export interface GlossaryEntry {
  en: string;
  hi: string;
  es: string;
  fr: string;
  category: 'handling' | 'shipping' | 'packaging';
}

/** Local zero-external-API logistics & shipping label phrase dictionary. */
export const SHIPPING_GLOSSARY: GlossaryEntry[] = [
  { en: 'Handle with care', hi: 'सावधानी से संभालें', es: 'Manipular con cuidado', fr: 'Manipuler avec soin', category: 'handling' },
  { en: 'Fragile — glass inside', hi: 'नाज़ुक — अंदर काँच है', es: 'Frágil — vidrio en el interior', fr: 'Fragile — verre à l’intérieur', category: 'handling' },
  { en: 'This side up', hi: 'यह हिस्सा ऊपर रखें', es: 'Este lado hacia arriba', fr: 'Haut / Ce côté vers le haut', category: 'handling' },
  { en: 'Keep dry', hi: 'सूखा रखें', es: 'Mantener seco', fr: 'Craint l’humidité', category: 'handling' },
  { en: 'Do not stack', hi: 'ऊपर कुछ न रखें', es: 'No apilar', fr: 'Ne pas empiler', category: 'handling' },
  { en: 'Heavy package', hi: 'भारी पैकेज', es: 'Paquete pesado', fr: 'Colis lourd', category: 'handling' },
  { en: 'Perishable goods', hi: 'जल्द खराब होने वाला सामान', es: 'Productos perecederos', fr: 'Denrées périssables', category: 'handling' },
  { en: 'Do not bend', hi: 'मोड़े नहीं', es: 'No doblar', fr: 'Ne pas plier', category: 'handling' },
  { en: 'Express delivery', hi: 'त्वरित डिलीवरी', es: 'Entrega exprés', fr: 'Livraison express', category: 'shipping' },
  { en: 'Customs declaration attached', hi: 'सीमा शुल्क घोषणा संलग्न', es: 'Declaración de aduanas adjunta', fr: 'Déclaration en douane jointe', category: 'shipping' },
  { en: 'Signature required on delivery', hi: 'डिलीवरी पर हस्ताक्षर आवश्यक', es: 'Se requiere firma al recibir', fr: 'Signature requise à la livraison', category: 'shipping' },
  { en: 'International freight', hi: 'अंतर्राष्ट्रीय माल ढुलाई', es: 'Carga internacional', fr: 'Fret international', category: 'shipping' },
  { en: 'Standard parcel', hi: 'मानक पार्सल', es: 'Paquete estándar', fr: 'Colis standard', category: 'shipping' },
  { en: 'Corrugated box', hi: 'नालीदार कार्डबोर्ड बॉक्स', es: 'Caja de cartón corrugado', fr: 'Carton ondulé', category: 'packaging' },
  { en: 'Wooden crate', hi: 'लकड़ी का क्रेट', es: 'Caja de madera', fr: 'Caisse en bois', category: 'packaging' },
  { en: 'Mailer box', hi: 'मेलर बॉक्स', es: 'Caja de envío plana', fr: 'Boîte postale', category: 'packaging' },
  { en: 'Volume', hi: 'आयतन', es: 'Volumen', fr: 'Volume', category: 'packaging' },
  { en: 'Weight', hi: 'वज़न', es: 'Peso', fr: 'Poids', category: 'packaging' },
  { en: 'Length', hi: 'लंबाई', es: 'Longitud', fr: 'Longueur', category: 'packaging' },
  { en: 'Width', hi: 'चौड़ाई', es: 'Ancho', fr: 'Largeur', category: 'packaging' },
  { en: 'Height', hi: 'ऊँचाई', es: 'Altura', fr: 'Hauteur', category: 'packaging' },
];

export interface TranslationResult {
  translatedText: string;
  matchedPhrases: number;
  untranslatedTerms: string[];
}

/**
 * Translate shipping labels & packaging instructions locally across EN, HI, ES, FR.
 * Supports full-phrase matching and multi-line notes without paid/external APIs.
 */
export function translateShippingText(
  input: string,
  fromLang: LanguageCode,
  toLang: LanguageCode
): TranslationResult {
  const cleaned = input.trim();
  if (!cleaned) return { translatedText: '', matchedPhrases: 0, untranslatedTerms: [] };
  if (fromLang === toLang) return { translatedText: cleaned, matchedPhrases: 0, untranslatedTerms: [] };

  // Sort longest phrases first so specific phrases win over single words
  const sorted = [...SHIPPING_GLOSSARY].sort((a, b) => b[fromLang].length - a[fromLang].length);

  let matchedPhrases = 0;
  const untranslatedTerms: string[] = [];

  const translatedLines = cleaned.split(/\r?\n/).map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return '';

    // Exact phrase match first
    const exact = sorted.find((entry) => entry[fromLang].toLowerCase() === trimmed.toLowerCase());
    if (exact) {
      matchedPhrases++;
      return exact[toLang];
    }

    // Substring replacement preserving unmatched notes/IDs/numbers
    let out = trimmed;
    let lineMatched = false;
    for (const entry of sorted) {
      const src = entry[fromLang];
      const escaped = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
      if (regex.test(out)) {
        out = out.replace(regex, entry[toLang]);
        matchedPhrases++;
        lineMatched = true;
      }
    }

    if (!lineMatched) {
      untranslatedTerms.push(trimmed);
    }
    return out;
  });

  return {
    translatedText: translatedLines.join('\n'),
    matchedPhrases,
    untranslatedTerms,
  };
}
