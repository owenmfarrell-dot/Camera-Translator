import Tesseract from "tesseract.js";

export interface OCRResult {
  text: string;
  confidence: number;
  language: string;
}

/**
 * Detects text from an image using Tesseract.js
 * Works on both native and web platforms
 */
export async function detectTextFromImage(
  imageUri: string,
  base64?: string
): Promise<OCRResult> {
  try {
    // Use base64 if available (from camera capture), otherwise use URI
    const imageSource = base64 ? `data:image/jpeg;base64,${base64}` : imageUri;

    const result = await Tesseract.recognize(imageSource, "eng", {
      logger: (m) => {
        // Log progress if needed
        if (m.status === "recognizing text") {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    const text = result.data.text.trim();
    const confidence = result.data.confidence;

    return {
      text,
      confidence,
      language: "eng",
    };
  } catch (error) {
    console.error("OCR Error:", error);
    throw new Error("Failed to detect text from image");
  }
}

/**
 * Detects language from text (simple heuristic)
 * For MVP, we'll use a basic approach
 */
export function detectLanguage(text: string): string {
  // Simple heuristic: check for common non-Latin characters
  if (/[\u4E00-\u9FFF]/.test(text)) {
    return "Chinese"; // Simplified Chinese
  }
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) {
    return "Japanese";
  }
  if (/[\uAC00-\uD7AF]/.test(text)) {
    return "Korean";
  }
  if (/[\u0600-\u06FF]/.test(text)) {
    return "Arabic";
  }
  if (/[\u0400-\u04FF]/.test(text)) {
    return "Russian";
  }

  // Default to English for Latin scripts
  return "English";
}
