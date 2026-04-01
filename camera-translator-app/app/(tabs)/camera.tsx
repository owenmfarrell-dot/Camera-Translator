import { useState, useRef } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function CameraScreen() {
  const router = useRouter();
  const colors = useColors();
  const [permission, requestPermission] = useCameraPermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const [textDetected, setTextDetected] = useState(false);
  const cameraRef = useRef<any>(null);

  // Request camera permission on mount
  if (!permission) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!permission.granted) {
    return (
      <ScreenContainer className="items-center justify-center gap-4">
        <Text className="text-lg font-semibold text-foreground text-center px-4">
          Camera access is required to scan text
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-primary rounded-full py-3 px-6 active:opacity-80"
        >
          <Text className="text-white font-semibold">Grant Permission</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  const handleCapture = async () => {
    if (isProcessing || !cameraRef.current) return;

    setIsProcessing(true);
    try {
      // Capture photo from camera
      const photo = await (cameraRef.current as any).takePictureAsync({
        quality: 0.8,
        base64: true,
      });

      // Navigate to results screen with captured image
      router.push({
        pathname: "../results",
        params: {
          imageUri: photo?.uri || "",
          base64: photo?.base64 || "",
        },
      } as any);
    } catch (error) {
      console.error("Failed to capture photo:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ScreenContainer className="bg-black" containerClassName="bg-black">
      <View className="flex-1 relative">
        {/* Camera View */}
        <CameraView
          ref={cameraRef as any}
          style={{ flex: 1 }}
          facing="back"
          onCameraReady={() => setTextDetected(true)}
        />

        {/* Text Detection Indicator */}
        {textDetected && (
          <View className="absolute top-6 left-6 bg-success/80 rounded-full px-3 py-1 flex-row items-center gap-2">
            <View className="w-2 h-2 bg-white rounded-full" />
            <Text className="text-white text-xs font-semibold">Text Detected</Text>
          </View>
        )}

        {/* Bottom Controls */}
        <View className="absolute bottom-0 left-0 right-0 bg-black/50 px-6 py-8 flex-row items-center justify-center gap-6">
          {/* Capture Button */}
          <TouchableOpacity
            onPress={handleCapture}
            disabled={isProcessing}
            className="w-16 h-16 rounded-full bg-primary items-center justify-center active:opacity-80"
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <View className="w-14 h-14 rounded-full border-2 border-white" />
            )}
          </TouchableOpacity>

          {/* Info Text */}
          {!isProcessing && (
            <Text className="text-white text-sm flex-1">
              Tap to capture
            </Text>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}
