import React, { createContext, useContext, useState, useCallback } from "react";

export interface ScanData {
  id: string;
  imageUri: string;
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: number;
  confidence: number;
}

interface ScanContextType {
  currentScan: ScanData | null;
  setCurrentScan: (scan: ScanData | null) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
}

const ScanContext = createContext<ScanContextType | undefined>(undefined);

export function ScanProvider({ children }: { children: React.ReactNode }) {
  const [currentScan, setCurrentScan] = useState<ScanData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <ScanContext.Provider
      value={{
        currentScan,
        setCurrentScan,
        isProcessing,
        setIsProcessing,
        error,
        setError,
      }}
    >
      {children}
    </ScanContext.Provider>
  );
}

export function useScan() {
  const context = useContext(ScanContext);
  if (!context) {
    throw new Error("useScan must be used within ScanProvider");
  }
  return context;
}
