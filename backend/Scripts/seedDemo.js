import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import { Receipt, Wallet, Counter, History, Item } from "../models/receipt.model.js";

export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "Demo@1234";

export const DEMO_USERS = [
  {
    firstName: "Admin",
    lastName: "Demo",
    email: "admin@demo.com",
    role: "admin",
  },
  {
    firstName: "Approver",
    lastName: "SuperUser",
    email: "approver@demo.com",
    role: "superUser",
  },
  {
    firstName: "Viewer",
    lastName: "User",
    email: "viewer@demo.com",
    role: "user",
  },
];

/**
 * Idempotently seeds demo role accounts (and starter receipts/wallet if the DB is empty).
 * Disable in private production deployments by setting ENABLE_DEMO_SEED=false.
 */
export async function seedDemoData() {
  if (process.env.ENABLE_DEMO_SEED === "false") {
    return;
  }

  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const demo of DEMO_USERS) {
    const existing = await User.findOne({ email: demo.email });
    if (!existing) {
      await User.create({
        ...demo,
        password: hashedPassword,
      });
    }
  }

  const existingReceipts = await Receipt.countDocuments();
  const existingWallet = await Wallet.countDocuments();

  if (existingReceipts === 0 && existingWallet === 0) {
    await Wallet.create({ totalBalance: 25750 });
    await Counter.findOneAndUpdate(
      { id: "receiptId" },
      { $setOnInsert: { seq: 1003 } },
      { upsert: true, new: true }
    );

    const r1 = await Receipt.create({
      receiptNumber: 1001,
      name: "شراء مستلزمات مكتبية وإلكترونية",
      amount: 4250,
      purchased: true,
      approvalStatus: "approved",
      date: new Date("2026-12-01"),
    });
    const r2 = await Receipt.create({
      receiptNumber: 1002,
      name: "صيانة أجهزة الشبكة والسيرفر",
      amount: 3100,
      purchased: false,
      approvalStatus: "approved",
      date: new Date("2026-12-02"),
    });
    const r3 = await Receipt.create({
      receiptNumber: 1003,
      name: "تجهيز مستلزمات المطبخ والضيافة",
      amount: 1480,
      purchased: false,
      approvalStatus: "pending",
      date: new Date("2026-12-03"),
    });

    await Item.insertMany([
      { receiptId: r1._id, count: 5, description: "أحبار طابعة ليزر HP", price: 650 },
      { receiptId: r1._id, count: 4, description: "رزم ورق طباعة A4", price: 250 },
      { receiptId: r2._id, count: 2, description: "كابلات شبكة Cat6 ووصلات RJ45", price: 550 },
      { receiptId: r2._id, count: 1, description: "صيانة وحدة التبديل Switch", price: 2000 },
      { receiptId: r3._id, count: 8, description: "عبوات مياه معدنية", price: 85 },
      { receiptId: r3._id, count: 4, description: "مستلزمات ضيافة مكتبية", price: 200 },
    ]);

    await History.insertMany([
      { type: "addMoney", amount: 25000, date: new Date("2026-11-28") },
      { type: "purchase", receiptId: r1._id, amount: 4250, date: new Date("2026-12-01") },
      { type: "addMoney", amount: 5000, date: new Date("2026-12-02") },
    ]);
  }
}

// Allow running directly via `npm run seed`
const isDirectRun = process.argv[1]?.replace(/\\/g, "/").endsWith("/Scripts/seedDemo.js");
if (isDirectRun) {
  const dotenv = await import("dotenv");
  const mongoose = (await import("mongoose")).default;
  dotenv.config();
  const url = process.env.url || process.env.MONGO_URI;
  if (!url) {
    console.error("Missing MongoDB connection string in process.env.url");
    process.exit(1);
  }
  await mongoose.connect(url);
  await seedDemoData();
  console.log("Demo users & starter data seeded.");
  await mongoose.disconnect();
}
