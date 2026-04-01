import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useColors } from "@/hooks/use-colors";

interface RewardAdProps {
  visible: boolean;
  remainingTime: number;
  onWatchAd: () => void;
  onClose: () => void;
}

export function RewardAd({ visible, remainingTime, onWatchAd, onClose }: RewardAdProps) {
  const colors = useColors();
  const [displayTime, setDisplayTime] = useState("30:00");

  useEffect(() => {
    // Format remaining time as MM:SS
    const minutes = Math.floor(remainingTime / 60000);
    const seconds = Math.floor((remainingTime % 60000) / 1000);
    setDisplayTime(`${minutes}:${seconds.toString().padStart(2, "0")}`);
  }, [remainingTime]);

  if (!visible) return null;

  return (
    <View className="bg-primary/10 border border-primary rounded-lg p-4 gap-3">
      {/* Header */}
      <View>
        <Text className="text-sm font-bold text-primary uppercase">Reward Active</Text>
        <Text className="text-xs text-muted mt-1">
          Unlimited scans for {displayTime}
        </Text>
      </View>

      {/* Info */}
      <View className="bg-white rounded-lg p-3">
        <Text className="text-sm text-foreground text-center">
          No ads will be shown during this period. Enjoy unlimited translations!
        </Text>
      </View>

      {/* Action Button */}
      <TouchableOpacity
        onPress={onClose}
        className="bg-primary rounded-full py-2 items-center active:opacity-80"
      >
        <Text className="text-white font-semibold text-sm">Got it</Text>
      </TouchableOpacity>
    </View>
  );
}
