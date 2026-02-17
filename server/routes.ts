import type { Express } from "express";
import { createServer, type Server } from "node:http";
import {
  getAllProducts,
  getProductById,
  getProductsByCategory,
  getCartItems,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  createOrder,
  getOrders,
  seedProducts,
} from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  await seedProducts();

  app.get("/api/products", async (_req, res) => {
    try {
      const allProducts = await getAllProducts();
      res.json(allProducts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await getProductById(parseInt(req.params.id));
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.get("/api/products/category/:category", async (req, res) => {
    try {
      const categoryProducts = await getProductsByCategory(
        req.params.category,
      );
      res.json(categoryProducts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/cart/:sessionId", async (req, res) => {
    try {
      const items = await getCartItems(req.params.sessionId);
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const { sessionId, productId, quantity, size } = req.body;
      const item = await addToCart(sessionId, productId, quantity, size);
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  app.put("/api/cart/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      const item = await updateCartQuantity(parseInt(req.params.id), quantity);
      res.json(item || { deleted: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to update cart" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      await removeFromCart(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const { sessionId, subtotal, deliveryFee, tax, total, items } = req.body;
      const order = await createOrder(
        sessionId,
        subtotal,
        deliveryFee,
        tax,
        total,
        items,
      );
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get("/api/orders/:sessionId", async (req, res) => {
    try {
      const orderList = await getOrders(req.params.sessionId);
      res.json(orderList);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
