import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ScanData } from "./scan-context";

const HISTORY_KEY = "camera_translator_history";
const MAX_HISTORY_ITEMS = 100;

/**
 * Save a scan to history
 */
export async function saveScanToHistory(scan: ScanData): Promise<void> {
  try {
    const history = await getHistory();

    // Add new scan to the beginning
    const updated = [scan, ...history];

    // Keep only the last MAX_HISTORY_ITEMS
    const trimmed = updated.slice(0, MAX_HISTORY_ITEMS);

    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch (error) {
    console.error("Failed to save scan to history:", error);
    throw new Error("Failed to save scan");
  }
}

/**
 * Get all scans from history
 */
export async function getHistory(): Promise<ScanData[]> {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);
    if (!data) return [];

    const history = JSON.parse(data) as ScanData[];
    return history;
  } catch (error) {
    console.error("Failed to get history:", error);
    return [];
  }
}

/**
 * Get a specific scan by ID
 */
export async function getScanById(scanId: string): Promise<ScanData | null> {
  try {
    const history = await getHistory();
    return history.find((scan) => scan.id === scanId) || null;
  } catch (error) {
    console.error("Failed to get scan:", error);
    return null;
  }
}

/**
 * Delete a scan from history
 */
export async function deleteScan(scanId: string): Promise<void> {
  try {
    const history = await getHistory();
    const updated = history.filter((scan) => scan.id !== scanId);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error("Failed to delete scan:", error);
    throw new Error("Failed to delete scan");
  }
}

/**
 * Clear all history
 */
export async function clearHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error("Failed to clear history:", error);
    throw new Error("Failed to clear history");
  }
}

/**
 * Get history count
 */
export async function getHistoryCount(): Promise<number> {
  try {
    const history = await getHistory();
    return history.length;
  } catch (error) {
    console.error("Failed to get history count:", error);
    return 0;
  }
}
