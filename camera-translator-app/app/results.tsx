import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useScan } from "@/lib/scan-context";
import { useTranslation } from "@/lib/translation-context";
import { useAds } from "@/lib/ad-context";
import { detectTextFromImage } from "@/lib/ocr-service";
import { translateText } from "@/lib/translation-service";
import { saveScanToHistory } from "@/lib/history-service";
import { InterstitialAd } from "@/components/interstitial-ad";
import { RewardAd } from "@/components/reward-ad";

type OverlayMode = "original" | "translated" | "side-by-side";

export default function ResultsScreen() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams();
  const { currentScan, setCurrentScan, error, setError } = useScan();
  const { targetLanguage } = useTranslation();
  const { showInterstitialAd, setShowInterstitialAd, rewardAdActive, rewardAdRemainingTime, onScanCompleted, onRewardAdWatched } = useAds();
  const [overlayMode, setOverlayMode] = useState<OverlayMode>("translated");
  const [isLoadingOCR, setIsLoadingOCR] = useState(false);
  const [isLoadingTranslation, setIsLoadingTranslation] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showRewardAdBanner, setShowRewardAdBanner] = useState(false);

  // Process image on mount
  useEffect(() => {
    const processImage = async () => {
      const imageUri = params.imageUri as string;
      const base64 = params.base64 as string;

      if (!imageUri) return;

      try {
        setIsLoadingOCR(true);
        setError(null);

        // Step 1: Detect text using OCR
        const ocrResult = await detectTextFromImage(imageUri, base64);
        console.log("OCR Result:", ocrResult);

        // Step 2: Translate detected text
        setIsLoadingTranslation(true);
        const translationResult = await translateText(
          ocrResult.text,
          "en",
          targetLanguage
        );

        // Create scan data
        const scanData = {
          id: Date.now().toString(),
          imageUri,
          originalText: ocrResult.text,
          translatedText: translationResult.translatedText,
          sourceLanguage: "en",
          targetLanguage: translationResult.targetLanguage,
          timestamp: Date.now(),
          confidence: ocrResult.confidence,
        };

        setCurrentScan(scanData);

        // Track scan and check for ads
        await onScanCompleted();
        setShowRewardAdBanner(rewardAdActive);
      } catch (err) {
        console.error("Processing error:", err);
        setError(err instanceof Error ? err.message : "Failed to process image");
      } finally {
        setIsLoadingOCR(false);
        setIsLoadingTranslation(false);
      }
    };

    processImage();
  }, [params.imageUri, params.base64, targetLanguage, setCurrentScan, setError, onScanCompleted, rewardAdActive]);

  const handleSaveToHistory = async () => {
    if (!currentScan) return;

    setIsSaving(true);
    try {
      await saveScanToHistory(currentScan);
      // Show success feedback
      alert("Scan saved to history!");
    } catch (err) {
      console.error("Failed to save:", err);
      alert("Failed to save scan");
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    if (!currentScan) return;

    try {
      const message = `Original: ${currentScan.originalText}\n\nTranslation: ${currentScan.translatedText}`;
      await Sharing.shareAsync(currentScan.imageUri, {
        mimeType: "image/jpeg",
        dialogTitle: "Share Translation",
      });
    } catch (err) {
      console.error("Failed to share:", err);
    }
  };

  const handleBackToCamera = () => {
    router.back();
  };

  if (isLoadingOCR || isLoadingTranslation) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-foreground mt-4 text-center">
          {isLoadingOCR ? "Detecting text..." : "Translating..."}
        </Text>
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer className="items-center justify-center gap-4">
        <Text className="text-lg font-semibold text-error text-center px-4">
          {error}
        </Text>
        <TouchableOpacity
          onPress={handleBackToCamera}
          className="bg-primary rounded-full py-3 px-6 active:opacity-80"
        >
          <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  if (!currentScan) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 gap-4 p-6">
          {/* Image Preview */}
          {currentScan.imageUri && (
            <View className="rounded-lg overflow-hidden bg-surface border border-border h-64">
              <Image
                source={{ uri: currentScan.imageUri }}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
              />
            </View>
          )}

          {/* Confidence Score */}
          <View className="flex-row items-center justify-between bg-surface rounded-lg p-3">
            <Text className="text-sm text-muted">Detection Confidence</Text>
            <Text className="text-sm font-semibold text-foreground">
              {Math.round(currentScan.confidence)}%
            </Text>
          </View>

          {/* Overlay Mode Selector */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-muted uppercase">Display Mode</Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => setOverlayMode("original")}
                className={`flex-1 py-2 px-3 rounded-lg items-center ${
                  overlayMode === "original"
                    ? "bg-primary"
                    : "bg-surface border border-border"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    overlayMode === "original" ? "text-white" : "text-foreground"
                  }`}
                >
                  Original
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setOverlayMode("translated")}
                className={`flex-1 py-2 px-3 rounded-lg items-center ${
                  overlayMode === "translated"
                    ? "bg-primary"
                    : "bg-surface border border-border"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    overlayMode === "translated" ? "text-white" : "text-foreground"
                  }`}
                >
                  Translated
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setOverlayMode("side-by-side")}
                className={`flex-1 py-2 px-3 rounded-lg items-center ${
                  overlayMode === "side-by-side"
                    ? "bg-primary"
                    : "bg-surface border border-border"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    overlayMode === "side-by-side" ? "text-white" : "text-foreground"
                  }`}
                >
                  Both
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Text Display */}
          <View className="gap-3">
            {(overlayMode === "original" || overlayMode === "side-by-side") && (
              <View className="bg-surface border border-border rounded-lg p-4">
                <Text className="text-xs font-semibold text-muted uppercase mb-2">
                  Original Text
                </Text>
                <Text className="text-lg text-foreground leading-relaxed">
                  {currentScan.originalText}
                </Text>
              </View>
            )}

            {(overlayMode === "translated" || overlayMode === "side-by-side") && (
              <View className="bg-primary/10 border border-primary rounded-lg p-4">
                <Text className="text-xs font-semibold text-primary uppercase mb-2">
                  Translated Text ({currentScan.targetLanguage})
                </Text>
                <Text className="text-lg text-foreground leading-relaxed">
                  {currentScan.translatedText}
                </Text>
              </View>
            )}
          </View>

          {/* Spacer */}
          <View className="flex-1" />

          {/* Action Buttons */}
          <View className="gap-3">
            <TouchableOpacity
              onPress={handleSaveToHistory}
              disabled={isSaving}
              className="bg-primary rounded-full py-3 px-6 items-center active:opacity-80"
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text className="text-white font-semibold">Save to History</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              className="bg-surface border border-border rounded-full py-3 px-6 items-center active:opacity-80"
            >
              <Text className="text-foreground font-semibold">Share</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleBackToCamera}
              className="bg-surface border border-border rounded-full py-3 px-6 items-center active:opacity-80"
            >
              <Text className="text-foreground font-semibold">Back to Camera</Text>
            </TouchableOpacity>
          </View>

          {/* Reward Ad Banner */}
          {showRewardAdBanner && (
            <RewardAd
              visible={rewardAdActive}
              remainingTime={rewardAdRemainingTime}
              onWatchAd={() => {}}
              onClose={() => setShowRewardAdBanner(false)}
            />
          )}

          {/* Interstitial Ad */}
          <InterstitialAd
            visible={showInterstitialAd}
            onClose={() => setShowInterstitialAd(false)}
            onAdWatched={onRewardAdWatched}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
