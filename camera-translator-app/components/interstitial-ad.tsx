import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Modal, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/use-colors";

interface InterstitialAdProps {
  visible: boolean;
  onClose: () => void;
  onAdWatched?: () => void;
}

export function InterstitialAd({ visible, onClose, onAdWatched }: InterstitialAdProps) {
  const colors = useColors();
  const [skipCountdown, setSkipCountdown] = useState(5);
  const [canSkip, setCanSkip] = useState(false);

  useEffect(() => {
    if (!visible) {
      setSkipCountdown(5);
      setCanSkip(false);
      return;
    }

    // Start countdown to allow skipping
    const interval = setInterval(() => {
      setSkipCountdown((prev) => {
        if (prev <= 1) {
          setCanSkip(true);
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [visible]);

  const handleClose = () => {
    onAdWatched?.();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={canSkip ? onClose : undefined}
    >
      <View className="flex-1 bg-black/80 items-center justify-center">
        {/* Ad Container */}
        <View className="bg-white rounded-lg p-6 mx-6 items-center gap-4 w-full max-w-sm">
          {/* Ad Header */}
          <View className="w-full items-center gap-2">
            <Text className="text-lg font-bold text-foreground">Advertisement</Text>
            <Text className="text-sm text-muted text-center">
              Sponsored content from our partners
            </Text>
          </View>

          {/* Ad Content Placeholder */}
          <View
            className="w-full h-48 rounded-lg items-center justify-center"
            style={{ backgroundColor: colors.surface }}
          >
            <ActivityIndicator size="large" color={colors.primary} />
            <Text className="text-sm text-muted mt-4">Loading ad...</Text>
          </View>

          {/* Skip Button */}
          {canSkip ? (
            <TouchableOpacity
              onPress={onClose}
              className="w-full bg-surface border border-border rounded-full py-3 items-center active:opacity-80"
            >
              <Text className="text-foreground font-semibold">Skip</Text>
            </TouchableOpacity>
          ) : (
            <View className="w-full bg-surface border border-border rounded-full py-3 items-center">
              <Text className="text-muted font-semibold">
                Skip in {skipCountdown}s
              </Text>
            </View>
          )}

          {/* Watch Ad Button */}
          <TouchableOpacity
            onPress={handleClose}
            className="w-full bg-primary rounded-full py-3 items-center active:opacity-80"
          >
            <Text className="text-white font-semibold">Watch Ad</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
