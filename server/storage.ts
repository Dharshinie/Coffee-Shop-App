import { drizzle } from "drizzle-orm/node-postgres";
import { eq, and, desc } from "drizzle-orm";
import {
  products,
  cart,
  orders,
  orderItems,
  type Product,
  type CartItem,
  type Order,
  type OrderItem,
} from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

export const db = drizzle(process.env.DATABASE_URL);

export async function getAllProducts(): Promise<Product[]> {
  return db.select().from(products).orderBy(products.name);
}

export async function getProductById(
  id: number,
): Promise<Product | undefined> {
  const result = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .limit(1);
  return result[0];
}

export async function getProductsByCategory(
  category: string,
): Promise<Product[]> {
  return db
    .select()
    .from(products)
    .where(eq(products.category, category))
    .orderBy(products.name);
}

export async function getCartItems(sessionId: string): Promise<
  (CartItem & { product: Product })[]
> {
  const items = await db
    .select()
    .from(cart)
    .where(eq(cart.sessionId, sessionId))
    .orderBy(desc(cart.createdAt));

  const result: (CartItem & { product: Product })[] = [];
  for (const item of items) {
    const product = await getProductById(item.productId);
    if (product) {
      result.push({ ...item, product });
    }
  }
  return result;
}

export async function addToCart(
  sessionId: string,
  productId: number,
  quantity: number,
  size: string,
): Promise<CartItem> {
  const existing = await db
    .select()
    .from(cart)
    .where(
      and(
        eq(cart.sessionId, sessionId),
        eq(cart.productId, productId),
        eq(cart.size, size),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    const updated = await db
      .update(cart)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cart.id, existing[0].id))
      .returning();
    return updated[0];
  }

  const result = await db
    .insert(cart)
    .values({ sessionId, productId, quantity, size })
    .returning();
  return result[0];
}

export async function updateCartQuantity(
  id: number,
  quantity: number,
): Promise<CartItem | undefined> {
  if (quantity <= 0) {
    await db.delete(cart).where(eq(cart.id, id));
    return undefined;
  }
  const result = await db
    .update(cart)
    .set({ quantity })
    .where(eq(cart.id, id))
    .returning();
  return result[0];
}

export async function removeFromCart(id: number): Promise<void> {
  await db.delete(cart).where(eq(cart.id, id));
}

export async function clearCart(sessionId: string): Promise<void> {
  await db.delete(cart).where(eq(cart.sessionId, sessionId));
}

export async function createOrder(
  sessionId: string,
  subtotal: string,
  deliveryFee: string,
  tax: string,
  total: string,
  items: { productId: number; quantity: number; size: string; price: string }[],
): Promise<Order> {
  const [order] = await db
    .insert(orders)
    .values({ sessionId, subtotal, deliveryFee, tax, total })
    .returning();

  for (const item of items) {
    await db.insert(orderItems).values({
      orderId: order.id,
      productId: item.productId,
      quantity: item.quantity,
      size: item.size,
      price: item.price,
    });
  }

  await clearCart(sessionId);
  return order;
}

export async function getOrders(sessionId: string): Promise<
  (Order & { items: (OrderItem & { product: Product })[] })[]
> {
  const orderList = await db
    .select()
    .from(orders)
    .where(eq(orders.sessionId, sessionId))
    .orderBy(desc(orders.createdAt));

  const result: (Order & { items: (OrderItem & { product: Product })[] })[] =
    [];
  for (const order of orderList) {
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    const itemsWithProducts: (OrderItem & { product: Product })[] = [];
    for (const item of items) {
      const product = await getProductById(item.productId);
      if (product) {
        itemsWithProducts.push({ ...item, product });
      }
    }
    result.push({ ...order, items: itemsWithProducts });
  }
  return result;
}
