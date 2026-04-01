import React, { createContext, useContext, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SUPPORTED_LANGUAGES } from "./translation-service";

interface TranslationContextType {
  sourceLanguage: string;
  targetLanguage: string;
  setSourceLanguage: (lang: string) => Promise<void>;
  setTargetLanguage: (lang: string) => Promise<void>;
  isLoading: boolean;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export function TranslationProvider({ children }: { children: React.ReactNode }) {
  const [sourceLanguage, setSourceLanguageState] = useState("en");
  const [targetLanguage, setTargetLanguageState] = useState("es");
  const [isLoading, setIsLoading] = useState(false);

  // Load saved preferences on mount
  React.useEffect(() => {
    const loadPreferences = async () => {
      try {
        const saved = await AsyncStorage.getItem("translationPreferences");
        if (saved) {
          const prefs = JSON.parse(saved);
          setSourceLanguageState(prefs.source || "en");
          setTargetLanguageState(prefs.target || "es");
        }
      } catch (error) {
        console.error("Failed to load translation preferences:", error);
      }
    };
    loadPreferences();
  }, []);

  const setSourceLanguage = useCallback(async (lang: string) => {
    setIsLoading(true);
    try {
      setSourceLanguageState(lang);
      const current = await AsyncStorage.getItem("translationPreferences");
      const prefs = current ? JSON.parse(current) : {};
      await AsyncStorage.setItem(
        "translationPreferences",
        JSON.stringify({ ...prefs, source: lang })
      );
    } catch (error) {
      console.error("Failed to save source language:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setTargetLanguage = useCallback(async (lang: string) => {
    setIsLoading(true);
    try {
      setTargetLanguageState(lang);
      const current = await AsyncStorage.getItem("translationPreferences");
      const prefs = current ? JSON.parse(current) : {};
      await AsyncStorage.setItem(
        "translationPreferences",
        JSON.stringify({ ...prefs, target: lang })
      );
    } catch (error) {
      console.error("Failed to save target language:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <TranslationContext.Provider
      value={{
        sourceLanguage,
        targetLanguage,
        setSourceLanguage,
        setTargetLanguage,
        isLoading,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error("useTranslation must be used within TranslationProvider");
  }
  return context;
}
