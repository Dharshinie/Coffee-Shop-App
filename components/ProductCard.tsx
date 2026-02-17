import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

const imageMap: Record<string, any> = {
  espresso: require("@/assets/images/espresso.png"),
  cappuccino: require("@/assets/images/cappuccino.png"),
  latte: require("@/assets/images/latte.png"),
  americano: require("@/assets/images/americano.png"),
  mocha: require("@/assets/images/mocha.png"),
  "flat-white": require("@/assets/images/flat-white.png"),
};

function resolveImage(src?: string | null) {
  if (!src) return imageMap.espresso;
  const s = String(src).trim();
  // If it's a URL, return a uri source for expo-image
  if (/^https?:\/\//i.test(s)) return { uri: s } as any;

  // Normalize to the filename (handle values like "espresso.png" or "/images/espresso.png")
  const parts = s.split(/[/\\]/);
  let name = parts[parts.length - 1];
  // Remove file extension if present
  name = name.replace(/\.[^/.]+$/, "");
  const raw = name.toLowerCase();
  const candidates = [raw, raw.replace(/\s+/g, "-"), raw.replace(/-/g, " ")];
  for (const c of candidates) {
    if (imageMap[c]) return imageMap[c];
  }

  if (typeof globalThis !== "undefined" && (globalThis as any).__DEV__) {
    // Helpful warning in dev when image key can't be resolved
    // eslint-disable-next-line no-console
    console.warn("[image] unresolved image key:", src);
  }

  return imageMap.espresso;
}

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    price: string;
    category: string;
    image: string | null;
    rating: string | null;
  };
  onPress: () => void;
  onAdd: () => void;
}

export default function ProductCard({ product, onPress, onAdd }: ProductCardProps) {
  const handleAdd = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onAdd();
  };

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        <Image
          source={resolveImage(product.image)}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        <Text style={styles.category}>{product.category}</Text>
        <View style={styles.bottom}>
          <Text style={styles.price}>${product.price}</Text>
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.addPressed]}
            onPress={handleAdd}
          >
            <Ionicons name="add" size={20} color={Colors.white} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 16,
    margin: 6,
    overflow: "hidden",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: Colors.cardAlt,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  info: {
    padding: 12,
  },
  name: {
    fontSize: 15,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.text,
    marginBottom: 2,
  },
  category: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  bottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 16,
    fontFamily: "DMSans_700Bold",
    color: Colors.accent,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  addPressed: {
    backgroundColor: Colors.primaryLight,
  },
});
