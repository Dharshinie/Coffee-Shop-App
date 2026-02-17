import { drizzle } from "drizzle-orm/node-postgres";
import { eq, and, desc, sql, count } from "drizzle-orm";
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

const sampleProducts = [
  {
    name: "Espresso",
    description:
      "A concentrated form of coffee served in small, strong shots. Rich and full-bodied with a thick golden crema on top.",
    price: "3.99",
    category: "Espresso",
    image: "espresso",
    rating: "4.8",
    reviewCount: 245,
  },
  {
    name: "Cappuccino",
    description:
      "Equal parts espresso, steamed milk, and milk foam. A perfect balance of bold coffee and creamy texture.",
    price: "4.99",
    category: "Cappuccino",
    image: "cappuccino",
    rating: "4.7",
    reviewCount: 189,
  },
  {
    name: "Latte",
    description:
      "Espresso with steamed milk and a light layer of foam. Smooth, creamy, and perfect for any time of day.",
    price: "4.49",
    category: "Latte",
    image: "latte",
    rating: "4.6",
    reviewCount: 312,
  },
  {
    name: "Americano",
    description:
      "Espresso diluted with hot water, creating a smooth and rich coffee. Bold flavor with a lighter body.",
    price: "3.49",
    category: "Espresso",
    image: "americano",
    rating: "4.5",
    reviewCount: 156,
  },
  {
    name: "Mocha",
    description:
      "Rich espresso blended with chocolate and steamed milk. Topped with whipped cream for a decadent treat.",
    price: "5.49",
    category: "Mocha",
    image: "mocha",
    rating: "4.9",
    reviewCount: 278,
  },
  {
    name: "Flat White",
    description:
      "Double espresso with velvety microfoam milk. Stronger than a latte with a silky smooth texture.",
    price: "4.79",
    category: "Latte",
    image: "flat-white",
    rating: "4.7",
    reviewCount: 134,
  },
];

export async function seedProducts(): Promise<void> {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        category TEXT NOT NULL,
        image TEXT,
        rating DECIMAL(3,1) DEFAULT 4.5,
        review_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        email TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS cart (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        product_id INTEGER REFERENCES products(id) NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        size TEXT NOT NULL DEFAULT 'Medium',
        session_id TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        session_id TEXT,
        subtotal DECIMAL(10,2) NOT NULL,
        delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 2.00,
        tax DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER REFERENCES orders(id) NOT NULL,
        product_id INTEGER REFERENCES products(id) NOT NULL,
        quantity INTEGER NOT NULL,
        size TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL
      )
    `);

    const existing = await db.select({ value: count() }).from(products);
    if (existing[0].value === 0) {
      console.log("Seeding products...");
      await db.insert(products).values(sampleProducts);
      console.log("Products seeded successfully");
    } else {
      console.log(`Products already seeded (${existing[0].value} products found)`);
    }
  } catch (error) {
    console.error("Error seeding products:", error);
  }
}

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
