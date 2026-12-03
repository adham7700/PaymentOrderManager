import express from "express";
import filesRoutes from "./routes/filesRoutes.js";
import mongoose from "mongoose";
import File from "./models/files.model.js";
import cors from "cors";
import usersRoutes from "./routes/usersRoutes.js";
import receiptRoutes from "./routes/receiptsRoutes.js";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import { seedDemoData } from "./Scripts/seedDemo.js";

dotenv.config();

const url = process.env.url || process.env.MONGO_URI;
if (!url) {
  console.error("Missing MongoDB connection string in process.env.url (or MONGO_URI).");
  process.exit(1);
}

await mongoose.connect(url);
console.log("Connected to MongoDB");

try {
  await seedDemoData();
} catch (err) {
  console.warn("Demo seed skipped/failed:", err.message);
}

try {
  const changeStream = File.watch();
  changeStream.on("change", (change) => {
    console.log("DB changed:", change);
  });
  changeStream.on("error", (err) => {
    console.warn("MongoDB change stream disabled/unavailable:", err.message);
  });
} catch (err) {
  console.warn("MongoDB change stream not started:", err.message);
}

const allowedOrigins = (
  process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((s) => s.trim()).filter(Boolean)
    : ["http://localhost:5173", "http://10.10.10.46:5173"]
);

const corsOrigin = allowedOrigins.includes("*") ? "*" : allowedOrigins;

const app = express();
app.use(express.json());
app.use(cors({ origin: corsOrigin }));

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: corsOrigin },
});

app.use((req, res, next) => {
  req.io = io;
  next();
});

app.get("/", (_req, res) => res.json({ status: "ok", service: "PaymentOrderManager API" }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/file", filesRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/receipt", receiptRoutes);

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Listening on port: ${PORT}`);
});
