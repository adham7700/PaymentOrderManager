import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import filesRoutes from "./routes/filesRoutes.js";
import usersRoutes from "./routes/usersRoutes.js";
import receiptRoutes from "./routes/receiptsRoutes.js";
import { seedDemoData } from "./Scripts/seedDemo.js";

dotenv.config();

let dbInitPromise = null;

/**
 * Connects once to MongoDB (reusing the cached promise across serverless invocations)
 * and runs idempotent demo seeding when enabled.
 */
export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!dbInitPromise) {
    const url = process.env.url || process.env.MONGO_URI;
    if (!url) {
      throw new Error("Missing MongoDB connection string in process.env.url (or MONGO_URI).");
    }
    dbInitPromise = (async () => {
      await mongoose.connect(url);
      console.log("Connected to MongoDB");
      try {
        await seedDemoData();
      } catch (err) {
        console.warn("Demo seed skipped/failed:", err.message);
      }
      return mongoose.connection;
    })().catch((err) => {
      dbInitPromise = null;
      throw err;
    });
  }
  return dbInitPromise;
}

export function getCorsOrigin() {
  const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((s) => s.trim()).filter(Boolean)
    : ["http://localhost:5173", "http://10.10.10.46:5173"];
  return allowedOrigins.includes("*") ? "*" : allowedOrigins;
}

export function createApp(io = null) {
  const app = express();
  const corsOrigin = getCorsOrigin();
  const safeIo = io || { emit: () => {} };

  app.use(express.json());
  app.use(
    cors({
      origin: corsOrigin,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );

  app.use((req, _res, next) => {
    req.io = safeIo;
    next();
  });

  app.get("/", (_req, res) =>
    res.json({ status: "ok", service: "PaymentOrderManager API" })
  );
  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/file", filesRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/receipt", receiptRoutes);

  return app;
}

const app = createApp();
export default app;
