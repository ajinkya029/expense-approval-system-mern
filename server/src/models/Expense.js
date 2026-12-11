import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    amount: { type: Number, required: true, min: 0.01 },
    currency: {
      type: String,
      enum: ["INR", "USD", "EUR", "GBP"],
      default: "INR",
    },
    category: {
      type: String,
      enum: [
        "Travel",
        "Meals",
        "Accommodation",
        "Software",
        "Office supplies",
        "Other",
      ],
      default: "Other",
    },
    expenseDate: { type: Date, required: true },
    receiptUrl: { type: String, trim: true, default: "" },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: { type: Date, default: null },
    reviewNote: { type: String, trim: true, maxlength: 500, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("Expense", expenseSchema);
