import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Expense from "./models/Expense.js";

await mongoose.connect(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/expense_approval",
);
try {
  await Expense.deleteMany({});
  await User.deleteMany({});
  const password = await bcrypt.hash("Password123!", 12);
  const [admin, manager, employee] = await User.create([
    {
      name: "Avery Admin",
      email: "admin@example.com",
      password,
      role: "admin",
    },
    {
      name: "Morgan Manager",
      email: "manager@example.com",
      password,
      role: "manager",
    },
    {
      name: "Taylor Employee",
      email: "employee@example.com",
      password,
      role: "employee",
    },
  ]);
  await Expense.create([
    {
      title: "Client visit - train fare",
      description: "Round trip for client meeting.",
      amount: 1850,
      currency: "INR",
      category: "Travel",
      expenseDate: new Date("2026-12-02"),
      submittedBy: employee._id,
      status: "pending",
    },
    {
      title: "Team lunch",
      description: "Lunch during project workshop.",
      amount: 2400,
      currency: "INR",
      category: "Meals",
      expenseDate: new Date("2026-11-26"),
      submittedBy: employee._id,
      status: "approved",
      reviewedBy: manager._id,
      reviewedAt: new Date(),
      reviewNote: "Approved.",
    },
    {
      title: "Design software subscription",
      amount: 1200,
      currency: "INR",
      category: "Software",
      expenseDate: new Date("2026-11-20"),
      submittedBy: employee._id,
      status: "rejected",
      reviewedBy: manager._id,
      reviewedAt: new Date(),
      reviewNote: "Please attach the invoice.",
    },
  ]);
  console.log(
    "Seed complete. Demo users: admin@example.com, manager@example.com, employee@example.com",
  );
} finally {
  await mongoose.disconnect();
}
