import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Dimensions,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

const { width, height } = Dimensions.get("window");

export default function GetStartedScreen() {
  const insets = useSafeAreaInsets();

  const handleGetStarted = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.replace("/(tabs)");
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Image
        source={require("@/assets/images/coffee-splash.png")}
        style={styles.backgroundImage}
        contentFit="cover"
      />
      <LinearGradient
        colors={["transparent", "rgba(44, 24, 16, 0.4)", "rgba(44, 24, 16, 0.95)"]}
        locations={[0, 0.5, 1]}
        style={styles.gradient}
      />
      <View
        style={[
          styles.content,
          {
            paddingBottom: Platform.OS === "web"
              ? 34 + 40
              : insets.bottom + 40,
          },
        ]}
      >
        <View style={styles.textContainer}>
          <Text style={styles.subtitle}>Welcome to</Text>
          <Text style={styles.title}>Choose your{"\n"}Favorite Coffee</Text>
          <Text style={styles.description}>
            Discover the finest selection of premium coffee, crafted to
            perfection for your everyday moments.
          </Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={handleGetStarted}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width,
    height,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 28,
  },
  textContainer: {
    marginBottom: 36,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "DMSans_400Regular",
    color: Colors.goldLight,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  title: {
    fontSize: 36,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.white,
    lineHeight: 44,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    fontFamily: "DMSans_400Regular",
    color: "rgba(245, 237, 227, 0.7)",
    lineHeight: 22,
  },
  button: {
    backgroundColor: Colors.accent,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  buttonPressed: {
    backgroundColor: Colors.accentLight,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 17,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    letterSpacing: 0.5,
  },
});
