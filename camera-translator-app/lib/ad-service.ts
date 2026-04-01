import AsyncStorage from "@react-native-async-storage/async-storage";

interface AdTrackingData {
  scanCount: number;
  lastInterstitialShown: number;
  rewardAdActive: boolean;
  rewardAdExpiresAt: number;
  impressionCount: number;
}

const AD_TRACKING_KEY = "ad_tracking_data";
const INTERSTITIAL_FREQUENCY = 3; // Show after every 3 scans
const REWARD_AD_DURATION = 30 * 60 * 1000; // 30 minutes in milliseconds

/**
 * Initialize ad tracking data
 */
async function initializeAdTracking(): Promise<AdTrackingData> {
  try {
    const existing = await AsyncStorage.getItem(AD_TRACKING_KEY);
    if (existing) {
      return JSON.parse(existing);
    }

    const initial: AdTrackingData = {
      scanCount: 0,
      lastInterstitialShown: 0,
      rewardAdActive: false,
      rewardAdExpiresAt: 0,
      impressionCount: 0,
    };

    await AsyncStorage.setItem(AD_TRACKING_KEY, JSON.stringify(initial));
    return initial;
  } catch (error) {
    console.error("Failed to initialize ad tracking:", error);
    return {
      scanCount: 0,
      lastInterstitialShown: 0,
      rewardAdActive: false,
      rewardAdExpiresAt: 0,
      impressionCount: 0,
    };
  }
}

/**
 * Get current ad tracking data
 */
export async function getAdTrackingData(): Promise<AdTrackingData> {
  try {
    const data = await AsyncStorage.getItem(AD_TRACKING_KEY);
    if (!data) {
      return initializeAdTracking();
    }

    const tracking = JSON.parse(data) as AdTrackingData;

    // Check if reward ad has expired
    if (tracking.rewardAdActive && tracking.rewardAdExpiresAt < Date.now()) {
      tracking.rewardAdActive = false;
      await AsyncStorage.setItem(AD_TRACKING_KEY, JSON.stringify(tracking));
    }

    return tracking;
  } catch (error) {
    console.error("Failed to get ad tracking data:", error);
    return initializeAdTracking();
  }
}

/**
 * Track a new scan and return whether to show interstitial ad
 */
export async function trackScan(): Promise<boolean> {
  try {
    const tracking = await getAdTrackingData();
    tracking.scanCount++;

    // Check if we should show interstitial ad
    const shouldShowInterstitial =
      tracking.scanCount % INTERSTITIAL_FREQUENCY === 0 &&
      !tracking.rewardAdActive;

    if (shouldShowInterstitial) {
      tracking.lastInterstitialShown = Date.now();
    }

    await AsyncStorage.setItem(AD_TRACKING_KEY, JSON.stringify(tracking));
    return shouldShowInterstitial;
  } catch (error) {
    console.error("Failed to track scan:", error);
    return false;
  }
}

/**
 * Activate reward ad (after user watches it)
 */
export async function activateRewardAd(): Promise<void> {
  try {
    const tracking = await getAdTrackingData();
    tracking.rewardAdActive = true;
    tracking.rewardAdExpiresAt = Date.now() + REWARD_AD_DURATION;
    tracking.impressionCount++;

    await AsyncStorage.setItem(AD_TRACKING_KEY, JSON.stringify(tracking));
  } catch (error) {
    console.error("Failed to activate reward ad:", error);
  }
}

/**
 * Check if reward ad is currently active
 */
export async function isRewardAdActive(): Promise<boolean> {
  try {
    const tracking = await getAdTrackingData();
    return tracking.rewardAdActive && tracking.rewardAdExpiresAt > Date.now();
  } catch (error) {
    console.error("Failed to check reward ad status:", error);
    return false;
  }
}

/**
 * Get remaining time for reward ad (in milliseconds)
 */
export async function getRewardAdRemainingTime(): Promise<number> {
  try {
    const tracking = await getAdTrackingData();
    if (!tracking.rewardAdActive) return 0;

    const remaining = tracking.rewardAdExpiresAt - Date.now();
    return Math.max(0, remaining);
  } catch (error) {
    console.error("Failed to get reward ad remaining time:", error);
    return 0;
  }
}

/**
 * Record ad impression
 */
export async function recordAdImpression(): Promise<void> {
  try {
    const tracking = await getAdTrackingData();
    tracking.impressionCount++;
    await AsyncStorage.setItem(AD_TRACKING_KEY, JSON.stringify(tracking));
  } catch (error) {
    console.error("Failed to record ad impression:", error);
  }
}

/**
 * Get total ad impressions
 */
export async function getAdImpressions(): Promise<number> {
  try {
    const tracking = await getAdTrackingData();
    return tracking.impressionCount;
  } catch (error) {
    console.error("Failed to get ad impressions:", error);
    return 0;
  }
}
