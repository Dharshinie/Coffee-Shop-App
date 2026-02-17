import React, { useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useCart } from "@/context/CartContext";
import { getApiUrl } from "@/lib/query-client";
import { fetch } from "expo/fetch";

interface OrderProduct {
  id: number;
  name: string;
  price: string;
  image: string | null;
}

interface OrderItemType {
  id: number;
  quantity: number;
  size: string;
  price: string;
  product: OrderProduct;
}

interface OrderType {
  id: number;
  subtotal: string;
  deliveryFee: string;
  tax: string;
  total: string;
  status: string;
  createdAt: string;
  items: OrderItemType[];
}

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { sessionId } = useCart();

  const {
    data: orders = [],
    isLoading,
    refetch,
  } = useQuery<OrderType[]>({
    queryKey: ["/api/orders", sessionId],
    enabled: !!sessionId,
  });

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const formatDate = useCallback((dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }, []);

  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case "Delivered":
        return Colors.success;
      case "Pending":
        return Colors.warning;
      default:
        return Colors.textSecondary;
    }
  }, []);

  const getStatusIcon = useCallback(
    (status: string): React.ComponentProps<typeof Ionicons>["name"] => {
      switch (status) {
        case "Delivered":
          return "checkmark-circle";
        case "Pending":
          return "time";
        default:
          return "ellipse";
      }
    },
    [],
  );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <Ionicons
              name="receipt-outline"
              size={56}
              color={Colors.textLight}
            />
          </View>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Your order history will appear here
          </Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={false}
              onRefresh={refetch}
              tintColor={Colors.accent}
            />
          }
        >
          {orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderId}>Order #{order.id}</Text>
                  <Text style={styles.orderDate}>
                    {formatDate(order.createdAt)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(order.status) + "18" },
                  ]}
                >
                  <Ionicons
                    name={getStatusIcon(order.status)}
                    size={14}
                    color={getStatusColor(order.status)}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(order.status) },
                    ]}
                  >
                    {order.status}
                  </Text>
                </View>
              </View>

              <View style={styles.orderDivider} />

              {order.items.map((item) => (
                <View key={item.id} style={styles.orderItem}>
                  <Text style={styles.orderItemQty}>{item.quantity}x</Text>
                  <Text style={styles.orderItemName} numberOfLines={1}>
                    {item.product.name}
                  </Text>
                  <Text style={styles.orderItemSize}>({item.size})</Text>
                  <Text style={styles.orderItemPrice}>
                    $
                    {(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}

              <View style={styles.orderDivider} />

              <View style={styles.orderFooter}>
                <Text style={styles.orderTotalLabel}>Total</Text>
                <Text style={styles.orderTotal}>${order.total}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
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
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 100,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "PlayfairDisplay_700Bold",
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
  },
  orderCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderId: {
    fontSize: 16,
    fontFamily: "DMSans_700Bold",
    color: Colors.text,
  },
  orderDate: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontFamily: "DMSans_600SemiBold",
  },
  orderDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 12,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  orderItemQty: {
    fontSize: 14,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.accent,
    width: 30,
  },
  orderItemName: {
    flex: 1,
    fontSize: 14,
    fontFamily: "DMSans_400Regular",
    color: Colors.text,
  },
  orderItemSize: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.textSecondary,
    marginRight: 8,
  },
  orderItemPrice: {
    fontSize: 14,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.text,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderTotalLabel: {
    fontSize: 15,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.text,
  },
  orderTotal: {
    fontSize: 18,
    fontFamily: "DMSans_700Bold",
    color: Colors.accent,
  },
});
