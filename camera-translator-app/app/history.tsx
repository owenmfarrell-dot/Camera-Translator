import { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, ScrollView, FlatList, ActivityIndicator, Alert } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { getHistory, deleteScan, clearHistory } from "@/lib/history-service";
import type { ScanData } from "@/lib/scan-context";

export default function HistoryScreen() {
  const router = useRouter();
  const colors = useColors();
  const [scans, setScans] = useState<ScanData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load history when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const history = await getHistory();
      setScans(history);
    } catch (error) {
      console.error("Failed to load history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewScan = (scan: ScanData) => {
    // Navigate to results screen with scan data
    router.push({
      pathname: "../results",
      params: {
        scanId: scan.id,
        originalText: scan.originalText,
        translatedText: scan.translatedText,
      },
    });
  };

  const handleDeleteScan = async (scanId: string) => {
    try {
      await deleteScan(scanId);
      setScans(scans.filter((scan) => scan.id !== scanId));
    } catch (error) {
      console.error("Failed to delete scan:", error);
      Alert.alert("Error", "Failed to delete scan");
    }
  };

  const handleClearAll = async () => {
    if (scans.length === 0) return;

    // Confirm before clearing
    Alert.alert(
      "Clear History",
      "Are you sure you want to clear all history?",
      [
        { text: "Cancel", onPress: () => {}, style: "cancel" },
        {
          text: "Clear",
          onPress: async () => {
            try {
              await clearHistory();
              setScans([]);
            } catch (error) {
              console.error("Failed to clear history:", error);
              Alert.alert("Error", "Failed to clear history");
            }
          },
          style: "destructive",
        },
      ]
    );
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return `Today, ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const renderScanItem = ({ item, index }: { item: ScanData; index: number }) => {
    // Insert native ad every 3 items
    if (index > 0 && index % 3 === 0) {
      return (
        <View
          key={`ad-${index}`}
          className="bg-surface border border-border rounded-lg p-4 mb-3 items-center justify-center h-32"
        >
          <Text className="text-sm font-semibold text-foreground mb-2">
            Suggested App
          </Text>
          <Text className="text-xs text-muted text-center">
            Enhance your translation experience
          </Text>
          <TouchableOpacity className="mt-3 bg-primary rounded-full px-4 py-2 active:opacity-80">
            <Text className="text-white text-xs font-semibold">Install</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View key={item.id} className="mb-3">
        <TouchableOpacity
          onPress={() => handleViewScan(item)}
          className="bg-surface border border-border rounded-lg p-4 active:opacity-70"
        >
          <View className="flex-row justify-between items-start mb-2">
            <Text className="text-xs font-semibold text-primary uppercase">
              {item.targetLanguage}
            </Text>
            <Text className="text-xs text-muted">{formatDate(item.timestamp)}</Text>
          </View>
          <Text className="text-base font-semibold text-foreground mb-2 line-clamp-2">
            {item.originalText}
          </Text>
          <Text className="text-sm text-muted line-clamp-1">
            → {item.translatedText}
          </Text>
        </TouchableOpacity>

        {/* Delete Button */}
        <TouchableOpacity
          onPress={() => handleDeleteScan(item.id)}
          className="mt-2 px-4 py-2 rounded-lg bg-error/10 active:opacity-70"
        >
          <Text className="text-error text-xs font-semibold text-center">Delete</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1 gap-4 p-6">
        {/* Header */}
        <View className="gap-2">
          <Text className="text-2xl font-bold text-foreground">History</Text>
          <Text className="text-sm text-muted">
            {scans.length} {scans.length === 1 ? "scan" : "scans"}
          </Text>
        </View>

        {/* Scans List */}
        {scans.length > 0 ? (
          <FlatList
            data={scans}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={renderScanItem}
            contentContainerStyle={{ paddingBottom: 16 }}
          />
        ) : (
          <View className="flex-1 items-center justify-center gap-4">
            <Text className="text-lg font-semibold text-foreground">
              No scans yet
            </Text>
            <Text className="text-sm text-muted text-center">
              Start scanning text to build your history
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        {scans.length > 0 && (
          <View className="gap-2 mt-4">
            <TouchableOpacity
              onPress={handleClearAll}
              className="bg-error/10 border border-error rounded-full py-3 px-6 items-center active:opacity-80"
            >
              <Text className="text-error font-semibold">Clear All History</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
