import mongoose from "mongoose";

mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/expense_approval",
  )
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
