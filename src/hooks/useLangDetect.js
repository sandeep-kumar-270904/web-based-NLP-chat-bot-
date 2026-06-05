/**
 * Detects script/language from a text string using Unicode ranges.
 * Returns a BCP-47 language tag.
 */
export function detectLang(text) {
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te'; // Telugu
  if (/[\u0900-\u097F]/.test(text)) return 'hi'; // Hindi / Devanagari
  if (/[\u0600-\u06FF]/.test(text)) return 'ar'; // Arabic
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta'; // Tamil
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu'; // Gujarati
  if (/[\u0B00-\u0B7F]/.test(text)) return 'or'; // Odia
  return 'en'; // Default to English
}

export const LANG_LABELS = {
  en: '🇬🇧 English',
  te: '🇮🇳 Telugu',
  hi: '🇮🇳 Hindi',
  ar: '🇸🇦 Arabic',
  ta: '🇮🇳 Tamil',
  gu: '🇮🇳 Gujarati',
  or: '🇮🇳 Odia',
};
