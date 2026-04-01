import { ScrollView, Text, View, TouchableOpacity, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();

  // Placeholder for recent scans (will be populated from AsyncStorage)
  const recentScans = [
    { id: "1", text: "Hola Mundo", translated: "Hello World", language: "Spanish" },
    { id: "2", text: "Bonjour", translated: "Hello", language: "French" },
  ];

  const handleStartScanning = () => {
    router.push("../camera");
  };

  const handleViewScan = (scanId: string) => {
    // Navigate to results screen with scan data
    router.push({
      pathname: "../results",
      params: { scanId },
    });
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 gap-6 p-6">
          {/* Hero Section */}
          <View className="items-center gap-3 mt-4">
            <Text className="text-4xl font-bold text-foreground">
              📱 Translate Text
            </Text>
            <Text className="text-base text-muted text-center leading-relaxed">
              Point your camera at any text and instantly see the translation
            </Text>
          </View>

          {/* Primary CTA Button */}
          <TouchableOpacity
            onPress={handleStartScanning}
            className="bg-primary rounded-full py-4 px-6 items-center active:opacity-80"
          >
            <Text className="text-white font-semibold text-lg">Start Scanning</Text>
          </TouchableOpacity>

          {/* Recent Scans Section */}
          {recentScans.length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-semibold text-foreground">Recent Scans</Text>
              <FlatList
                data={recentScans}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => handleViewScan(item.id)}
                    className="bg-surface border border-border rounded-lg p-4 mb-3 active:opacity-70"
                  >
                    <Text className="text-sm text-muted mb-1">
                      {item.language}
                    </Text>
                    <Text className="text-base font-semibold text-foreground mb-2">
                      {item.text}
                    </Text>
                    <Text className="text-sm text-primary">
                      → {item.translated}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* Spacer */}
          <View className="flex-1" />

          {/* Banner Ad Placeholder */}
          <View
            className="bg-gray-100 border border-border rounded-lg p-4 items-center justify-center h-20"
            style={{ backgroundColor: colors.surface }}
          >
            <Text className="text-xs text-muted">Advertisement</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
