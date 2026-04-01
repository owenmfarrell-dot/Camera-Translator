import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import {
  trackScan,
  isRewardAdActive,
  getRewardAdRemainingTime,
  recordAdImpression,
  activateRewardAd,
} from "./ad-service";

interface AdContextType {
  showInterstitialAd: boolean;
  setShowInterstitialAd: (show: boolean) => void;
  rewardAdActive: boolean;
  rewardAdRemainingTime: number;
  onScanCompleted: () => Promise<void>;
  onRewardAdWatched: () => Promise<void>;
  recordAdView: () => Promise<void>;
}

const AdContext = createContext<AdContextType | undefined>(undefined);

export function AdProvider({ children }: { children: React.ReactNode }) {
  const [showInterstitialAd, setShowInterstitialAd] = useState(false);
  const [rewardAdActive, setRewardAdActive] = useState(false);
  const [rewardAdRemainingTime, setRewardAdRemainingTime] = useState(0);

  // Check reward ad status on mount
  useEffect(() => {
    const checkRewardAdStatus = async () => {
      const isActive = await isRewardAdActive();
      setRewardAdActive(isActive);

      if (isActive) {
        const remaining = await getRewardAdRemainingTime();
        setRewardAdRemainingTime(remaining);

        // Update remaining time every second
        const interval = setInterval(async () => {
          const newRemaining = await getRewardAdRemainingTime();
          if (newRemaining <= 0) {
            setRewardAdActive(false);
            clearInterval(interval);
          } else {
            setRewardAdRemainingTime(newRemaining);
          }
        }, 1000);

        return () => clearInterval(interval);
      }
    };

    checkRewardAdStatus();
  }, []);

  const onScanCompleted = useCallback(async () => {
    // Track the scan and check if we should show interstitial ad
    const shouldShowAd = await trackScan();

    // Don't show interstitial if reward ad is active
    const isRewardActive = await isRewardAdActive();
    if (shouldShowAd && !isRewardActive) {
      setShowInterstitialAd(true);
    }
  }, []);

  const onRewardAdWatched = useCallback(async () => {
    await activateRewardAd();
    setRewardAdActive(true);

    const remaining = await getRewardAdRemainingTime();
    setRewardAdRemainingTime(remaining);

    // Update remaining time every second
    const interval = setInterval(async () => {
      const newRemaining = await getRewardAdRemainingTime();
      if (newRemaining <= 0) {
        setRewardAdActive(false);
        clearInterval(interval);
      } else {
        setRewardAdRemainingTime(newRemaining);
      }
    }, 1000);
  }, []);

  const recordAdView = useCallback(async () => {
    await recordAdImpression();
  }, []);

  return (
    <AdContext.Provider
      value={{
        showInterstitialAd,
        setShowInterstitialAd,
        rewardAdActive,
        rewardAdRemainingTime,
        onScanCompleted,
        onRewardAdWatched,
        recordAdView,
      }}
    >
      {children}
    </AdContext.Provider>
  );
}

export function useAds() {
  const context = useContext(AdContext);
  if (!context) {
    throw new Error("useAds must be used within AdProvider");
  }
  return context;
}
