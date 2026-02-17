import React from "react";
import { StyleSheet, Text, View, Pressable, Platform } from "react-native";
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
  if (/^https?:\/\//i.test(s)) return { uri: s } as any;
  const parts = s.split(/[/\\]/);
  let name = parts[parts.length - 1];
  name = name.replace(/\.[^/.]+$/, "");
  const raw = name.toLowerCase();
  const candidates = [raw, raw.replace(/\s+/g, "-"), raw.replace(/-/g, " ")];
  for (const c of candidates) {
    if (imageMap[c]) return imageMap[c];
  }
  if (typeof globalThis !== "undefined" && (globalThis as any).__DEV__) {
    // eslint-disable-next-line no-console
    console.warn("[image] unresolved cart image key:", src);
  }
  return imageMap.espresso;
}

interface CartItemProps {
  item: {
    id: number;
    quantity: number;
    size: string;
    product: {
      id: number;
      name: string;
      price: string;
      image: string | null;
    };
  };
  onUpdateQuantity: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
}

export default function CartItemCard({
  item,
  onUpdateQuantity,
  onRemove,
}: CartItemProps) {
  const handlePress = (action: () => void) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    action();
  };

  const itemTotal = (parseFloat(item.product.price) * item.quantity).toFixed(2);

  return (
    <View style={styles.card}>
      <Image
        source={resolveImage(item.product.image)}
        style={styles.image}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.info}>
        <View style={styles.topRow}>
          <View style={styles.nameContainer}>
            <Text style={styles.name} numberOfLines={1}>
              {item.product.name}
            </Text>
            <Text style={styles.size}>{item.size}</Text>
          </View>
          <Pressable
            onPress={() => handlePress(() => onRemove(item.id))}
            hitSlop={10}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
          </Pressable>
        </View>
        <View style={styles.bottomRow}>
          <Text style={styles.price}>${itemTotal}</Text>
          <View style={styles.quantityContainer}>
            <Pressable
              style={styles.qtyButton}
              onPress={() =>
                handlePress(() => onUpdateQuantity(item.id, item.quantity - 1))
              }
            >
              <Ionicons name="remove" size={16} color={Colors.primary} />
            </Pressable>
            <Text style={styles.quantity}>{item.quantity}</Text>
            <Pressable
              style={styles.qtyButton}
              onPress={() =>
                handlePress(() => onUpdateQuantity(item.id, item.quantity + 1))
              }
            >
              <Ionicons name="add" size={16} color={Colors.primary} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: Colors.cardAlt,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  nameContainer: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 16,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.text,
  },
  size: {
    fontSize: 13,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  price: {
    fontSize: 16,
    fontFamily: "DMSans_700Bold",
    color: Colors.accent,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 10,
    paddingHorizontal: 4,
  },
  qtyButton: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  quantity: {
    fontSize: 15,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.text,
    marginHorizontal: 8,
    minWidth: 20,
    textAlign: "center",
  },
});
