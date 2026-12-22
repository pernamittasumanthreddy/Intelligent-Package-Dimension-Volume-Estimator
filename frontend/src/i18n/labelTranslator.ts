import { LanguageCode } from './translations';

export interface GlossaryEntry {
  en: string;
  hi: string;
  te: string;
  ta: string;
  es: string;
  fr: string;
  de: string;
  ar: string;
  category: 'handling' | 'shipping' | 'packaging';
}

/** Local zero-external-API logistics & shipping label phrase dictionary (8 languages). */
export const SHIPPING_GLOSSARY: GlossaryEntry[] = [
  {
    en: 'Handle with care', hi: 'सावधानी से संभालें', te: 'జాగ్రత్తగా నిర్వహించండి', ta: 'கவனமாக கையாளவும்',
    es: 'Manipular con cuidado', fr: 'Manipuler avec soin', de: 'Vorsichtig behandeln', ar: 'تعامل بعناية',
    category: 'handling',
  },
  {
    en: 'Fragile — glass inside', hi: 'नाज़ुक — अंदर काँच है', te: 'సున్నితమైనది — లోపల గాజు ఉంది', ta: 'உடையக்கூடியது — உள்ளே கண்ணாடி',
    es: 'Frágil — vidrio en el interior', fr: 'Fragile — verre à l’intérieur', de: 'Zerbrechlich — Glas im Inneren', ar: 'قابل للكسر — زجاج بالداخل',
    category: 'handling',
  },
  {
    en: 'This side up', hi: 'यह हिस्सा ऊपर रखें', te: 'ఈ వైపు పైకి ఉంచండి', ta: 'இந்த பக்கம் மேலே இருக்கட்டும்',
    es: 'Este lado hacia arriba', fr: 'Haut / Ce côté vers le haut', de: 'Diese Seite nach oben', ar: 'هذا الجانب للأعلى',
    category: 'handling',
  },
  {
    en: 'Keep dry', hi: 'सूखा रखें', te: 'పొడిగా ఉంచండి', ta: 'உலர்வாக வைத்திருக்கவும்',
    es: 'Mantener seco', fr: 'Craint l’humidité', de: 'Trocken lagern', ar: 'يحفظ جافًا',
    category: 'handling',
  },
  {
    en: 'Do not stack', hi: 'ऊपर कुछ न रखें', te: 'పైన పేర్చవద్దు', ta: 'மேலே அடுக்க வேண்டாம்',
    es: 'No apilar', fr: 'Ne pas empiler', de: 'Nicht stapeln', ar: 'لا تكدس فوقه',
    category: 'handling',
  },
  {
    en: 'Heavy package', hi: 'भारी पैकेज', te: 'బరువైన ప్యాకేజీ', ta: 'கனமான பொதி',
    es: 'Paquete pesado', fr: 'Colis lourd', de: 'Schweres Paket', ar: 'طرد ثقيل',
    category: 'handling',
  },
  {
    en: 'Perishable goods', hi: 'जल्द खराब होने वाला सामान', te: 'త్వరగా చెడిపోయే వస్తువులు', ta: 'விரைவில் கெடும் பொருட்கள்',
    es: 'Productos perecederos', fr: 'Denrées périssables', de: 'Verderbliche Waren', ar: 'بضائع سريعة التلف',
    category: 'handling',
  },
  {
    en: 'Do not bend', hi: 'मोड़े नहीं', te: 'వంచవద్దు', ta: 'வளைக்க வேண்டாம்',
    es: 'No doblar', fr: 'Ne pas plier', de: 'Nicht knicken', ar: 'لا تثنِ الطرد',
    category: 'handling',
  },
  {
    en: 'Express delivery', hi: 'त्वरित डिलीवरी', te: 'ఎక్స్‌ప్రెస్ డెలివరీ', ta: 'விரைவு விநியோகம்',
    es: 'Entrega exprés', fr: 'Livraison express', de: 'Expresslieferung', ar: 'توصيل سريع',
    category: 'shipping',
  },
  {
    en: 'Customs declaration attached', hi: 'सीमा शुल्क घोषणा संलग्न', te: 'కస్టమ్స్ డిక్లరేషన్ జతచేయబడింది', ta: 'சுங்க அறிவிப்பு இணைக்கப்பட்டுள்ளது',
    es: 'Declaración de aduanas adjunta', fr: 'Déclaration en douane jointe', de: 'Zollerklärung beigefügt', ar: 'إقرار الجمارك مرفق',
    category: 'shipping',
  },
  {
    en: 'Signature required on delivery', hi: 'डिलीवरी पर हस्ताक्षर आवश्यक', te: 'డెలివరీ సమయంలో సంతకం అవసరం', ta: 'விநியோகத்தின்போது கையொப்பம் தேவை',
    es: 'Se requiere firma al recibir', fr: 'Signature requise à la livraison', de: 'Unterschrift bei Zustellung erforderlich', ar: 'التوقيع مطلوب عند التسليم',
    category: 'shipping',
  },
  {
    en: 'International freight', hi: 'अंतर्राष्ट्रीय माल ढुलाई', te: 'అంతర్జాతీయ సరుకు రవాణా', ta: 'சர்வதேச சரக்கு',
    es: 'Carga internacional', fr: 'Fret international', de: 'Internationale Fracht', ar: 'شحن دولي',
    category: 'shipping',
  },
  {
    en: 'Corrugated box', hi: 'नालीदार कार्डबोर्ड बॉक्स', te: 'కోరుగేటెడ్ కార్డ్‌బోర్డ్ బాక్స్', ta: 'நெளி அட்டைப் பெட்டி',
    es: 'Caja de cartón corrugado', fr: 'Carton ondulé', de: 'Wellpappkarton', ar: 'صندوق كرتون مموج',
    category: 'packaging',
  },
  {
    en: 'Wooden crate', hi: 'लकड़ी का क्रेट', te: 'చెక్క క్రేట్', ta: 'மரப்பெட்டி',
    es: 'Caja de madera', fr: 'Caisse en bois', de: 'Holzkiste', ar: 'صندوق خشبي',
    category: 'packaging',
  },
  {
    en: 'Mailer box', hi: 'मेलर बॉक्स', te: 'మెయిలర్ బాక్స్', ta: 'மெயிலர் பெட்டி',
    es: 'Caja de envío plana', fr: 'Boîte postale', de: 'Versandkarton flach', ar: 'صندوق بريد',
    category: 'packaging',
  },
  {
    en: 'Volume', hi: 'आयतन', te: 'ఘనపరిమాణం', ta: 'கன அளவு',
    es: 'Volumen', fr: 'Volume', de: 'Volumen', ar: 'الحجم',
    category: 'packaging',
  },
  {
    en: 'Weight', hi: 'वज़न', te: 'బరువు', ta: 'எடை',
    es: 'Peso', fr: 'Poids', de: 'Gewicht', ar: 'الوزن',
    category: 'packaging',
  },
];

export interface TranslationResult {
  translatedText: string;
  matchedPhrases: number;
  untranslatedTerms: string[];
}

export function translateShippingText(
  input: string,
  fromLang: LanguageCode,
  toLang: LanguageCode
): TranslationResult {
  const cleaned = input.trim();
  if (!cleaned) return { translatedText: '', matchedPhrases: 0, untranslatedTerms: [] };
  if (fromLang === toLang) return { translatedText: cleaned, matchedPhrases: 0, untranslatedTerms: [] };

  const sorted = [...SHIPPING_GLOSSARY].sort((a, b) => b[fromLang].length - a[fromLang].length);

  let matchedPhrases = 0;
  const untranslatedTerms: string[] = [];

  const translatedLines = cleaned.split(/\r?\n/).map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return '';

    const exact = sorted.find((entry) => entry[fromLang].toLowerCase() === trimmed.toLowerCase());
    if (exact) {
      matchedPhrases++;
      return exact[toLang];
    }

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
