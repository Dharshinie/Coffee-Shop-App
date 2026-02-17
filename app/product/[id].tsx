import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useCart } from "@/context/CartContext";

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
    console.warn("[image] unresolved product image key:", src);
  }
  return imageMap.espresso;
}

const sizes = ["Small", "Medium", "Large"];
const sizeMultipliers: Record<string, number> = {
  Small: 0.85,
  Medium: 1,
  Large: 1.25,
};

interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string;
  category: string;
  image: string | null;
  rating: string | null;
  reviewCount: number | null;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState("Medium");
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["/api/products", id],
  });

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (isLoading || !product) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  const basePrice = parseFloat(product.price);
  const adjustedPrice = basePrice * sizeMultipliers[selectedSize];
  const totalPrice = adjustedPrice * quantity;

  const handleSizeChange = (size: string) => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    setSelectedSize(size);
  };

  const handleQuantityChange = (delta: number) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= 10) {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      setQuantity(newQty);
    }
  };

  const handleAddToCart = async () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    await addToCart(product.id, quantity, selectedSize);
    if (Platform.OS === "web") {
      alert("Added to cart!");
    } else {
      Alert.alert("Added to Cart", `${product.name} (${selectedSize}) added!`, [
        { text: "Continue Shopping", onPress: () => router.back() },
        { text: "OK" },
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={styles.imageContainer}>
            <Image
              source={resolveImage(product.image)}
              style={styles.productImage}
              contentFit="cover"
              transition={300}
            />
          <Pressable
            style={[styles.backButton, { top: topPadding + 8 }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={styles.titleContent}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productCategory}>{product.category}</Text>
            </View>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color={Colors.accent} />
              <Text style={styles.ratingText}>{product.rating}</Text>
              <Text style={styles.reviewCount}>
                ({product.reviewCount})
              </Text>
            </View>
          </View>

          <View style={styles.sizeSection}>
            <Text style={styles.sectionLabel}>Size</Text>
            <View style={styles.sizeOptions}>
              {sizes.map((size) => (
                <Pressable
                  key={size}
                  style={[
                    styles.sizeButton,
                    selectedSize === size && styles.sizeButtonActive,
                  ]}
                  onPress={() => handleSizeChange(size)}
                >
                  <Text
                    style={[
                      styles.sizeText,
                      selectedSize === size && styles.sizeTextActive,
                    ]}
                  >
                    {size}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.quantitySection}>
            <Text style={styles.sectionLabel}>Quantity</Text>
            <View style={styles.quantitySelector}>
              <Pressable
                style={[
                  styles.quantityButton,
                  quantity <= 1 && styles.quantityButtonDisabled,
                ]}
                onPress={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
              >
                <Ionicons
                  name="remove"
                  size={20}
                  color={quantity <= 1 ? Colors.textLight : Colors.primary}
                />
              </Pressable>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <Pressable
                style={styles.quantityButton}
                onPress={() => handleQuantityChange(1)}
              >
                <Ionicons name="add" size={20} color={Colors.primary} />
              </Pressable>
            </View>
          </View>

          <View style={styles.descriptionSection}>
            <Text style={styles.sectionLabel}>Description</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom:
              Platform.OS === "web" ? 34 : insets.bottom + 8,
          },
        ]}
      >
        <View style={styles.priceDisplay}>
          <Text style={styles.priceLabel}>Total</Text>
          <Text style={styles.priceValue}>${totalPrice.toFixed(2)}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.addToCartButton,
            pressed && styles.addToCartPressed,
          ]}
          onPress={handleAddToCart}
        >
          <Ionicons name="cart" size={20} color={Colors.white} />
          <Text style={styles.addToCartText}>Add to Cart</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: Colors.cardAlt,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  backButton: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  content: {
    padding: 20,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  titleContent: {
    flex: 1,
  },
  productName: {
    fontSize: 28,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text,
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 14,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  ratingText: {
    fontSize: 15,
    fontFamily: "DMSans_700Bold",
    color: Colors.text,
  },
  reviewCount: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
  },
  sizeSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 17,
    fontFamily: "DMSans_700Bold",
    color: Colors.text,
    marginBottom: 12,
  },
  sizeOptions: {
    flexDirection: "row",
    gap: 12,
  },
  sizeButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.card,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  sizeButtonActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  sizeText: {
    fontSize: 15,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.textSecondary,
  },
  sizeTextActive: {
    color: Colors.white,
  },
  quantitySection: {
    marginBottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quantitySelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingHorizontal: 6,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  quantityButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityButtonDisabled: {
    opacity: 0.4,
  },
  quantityValue: {
    fontSize: 18,
    fontFamily: "DMSans_700Bold",
    color: Colors.text,
    marginHorizontal: 16,
    minWidth: 24,
    textAlign: "center",
  },
  descriptionSection: {
    marginBottom: 24,
  },
  description: {
    fontSize: 15,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 10,
  },
  priceDisplay: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 13,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
  },
  priceValue: {
    fontSize: 22,
    fontFamily: "DMSans_700Bold",
    color: Colors.accent,
  },
  addToCartButton: {
    flexDirection: "row",
    backgroundColor: Colors.accent,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 28,
    alignItems: "center",
    gap: 8,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  addToCartPressed: {
    backgroundColor: Colors.accentLight,
    transform: [{ scale: 0.98 }],
  },
  addToCartText: {
    fontSize: 16,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
  },
});
