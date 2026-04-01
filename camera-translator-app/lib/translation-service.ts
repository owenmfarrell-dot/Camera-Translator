/**
 * Translation Service
 * Uses a simple translation API or fallback mock for MVP
 */

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

// Supported languages for MVP
export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "ja", name: "Japanese" },
  { code: "zh", name: "Chinese" },
  { code: "pt", name: "Portuguese" },
  { code: "it", name: "Italian" },
  { code: "ko", name: "Korean" },
  { code: "ar", name: "Arabic" },
];

/**
 * Translate text using a translation API
 * For MVP, we'll use a mock implementation that can be replaced with real API
 */
export async function translateText(
  text: string,
  sourceLanguage: string = "en",
  targetLanguage: string = "es"
): Promise<TranslationResult> {
  try {
    // Mock translation for MVP
    // In production, replace with actual Google Translate API or DeepL API
    const translatedText = await mockTranslate(text, sourceLanguage, targetLanguage);

    return {
      originalText: text,
      translatedText,
      sourceLanguage,
      targetLanguage,
    };
  } catch (error) {
    console.error("Translation Error:", error);
    throw new Error("Failed to translate text");
  }
}

/**
 * Mock translation function for MVP
 * Replace with real API call in production
 */
async function mockTranslate(
  text: string,
  sourceLanguage: string,
  targetLanguage: string
): Promise<string> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Simple mock translations for demo
  const mockTranslations: Record<string, Record<string, string>> = {
    "Hello World": {
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      de: "Hallo Welt",
      ja: "こんにちは世界",
      zh: "你好世界",
    },
    "Hola Mundo": {
      en: "Hello World",
      fr: "Bonjour le monde",
      de: "Hallo Welt",
    },
    Bonjour: {
      en: "Hello",
      es: "Hola",
      de: "Hallo",
      ja: "こんにちは",
    },
    "Guten Tag": {
      en: "Good day",
      es: "Buenos días",
      fr: "Bonjour",
    },
  };

  // Check if we have a mock translation
  const key = Object.keys(mockTranslations).find(
    (k) => k.toLowerCase() === text.toLowerCase()
  );

  if (key && mockTranslations[key][targetLanguage]) {
    return mockTranslations[key][targetLanguage];
  }

  // Fallback: return text with language code appended (for demo)
  return `${text} [${targetLanguage}]`;
}

/**
 * Get language code from language name
 */
export function getLanguageCode(languageName: string): string {
  const lang = SUPPORTED_LANGUAGES.find(
    (l) => l.name.toLowerCase() === languageName.toLowerCase()
  );
  return lang?.code || "en";
}

/**
 * Get language name from language code
 */
export function getLanguageName(languageCode: string): string {
  const lang = SUPPORTED_LANGUAGES.find((l) => l.code === languageCode);
  return lang?.name || "English";
}
