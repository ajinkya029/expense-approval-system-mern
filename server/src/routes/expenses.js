import { Router } from "express";
import Expense from "../models/Expense.js";
import { protect, allowRoles } from "../middleware/auth.js";
const router = Router();
router.use(protect);

router.get("/", async (req, res) => {
  const filter =
    req.user.role === "admin"
      ? {}
      : req.user.role === "manager"
        ? {}
        : { submittedBy: req.user._id };
  const expenses = await Expense.find(filter)
    .populate("submittedBy", "name email")
    .populate("reviewedBy", "name")
    .sort({ createdAt: -1 });
  res.json({ expenses });
});

router.post("/", async (req, res) => {
  const {
    title,
    description,
    amount,
    currency,
    category,
    expenseDate,
    receiptUrl,
  } = req.body;
  if (!title || !amount || !expenseDate)
    return res
      .status(400)
      .json({ message: "Title, amount, and expense date are required." });
  const expense = await Expense.create({
    title,
    description,
    amount,
    currency,
    category,
    expenseDate,
    receiptUrl,
    submittedBy: req.user._id,
  });
  await expense.populate("submittedBy", "name email");
  res.status(201).json({ expense });
});

router.get("/:id", async (req, res) => {
  const expense = await Expense.findById(req.params.id)
    .populate("submittedBy", "name email")
    .populate("reviewedBy", "name");
  if (!expense) return res.status(404).json({ message: "Expense not found." });
  if (
    req.user.role === "employee" &&
    !expense.submittedBy._id.equals(req.user._id)
  )
    return res.status(403).json({ message: "Not allowed." });
  res.json({ expense });
});

router.patch("/:id", async (req, res) => {
  const expense = await Expense.findById(req.params.id);
  if (!expense) return res.status(404).json({ message: "Expense not found." });
  if (!expense.submittedBy.equals(req.user._id) || expense.status !== "pending")
    return res
      .status(403)
      .json({ message: "Only the owner can edit a pending expense." });
  const allowed = [
    "title",
    "description",
    "amount",
    "currency",
    "category",
    "expenseDate",
    "receiptUrl",
  ];
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) expense[key] = req.body[key];
  });
  await expense.save();
  await expense.populate("submittedBy", "name email");
  res.json({ expense });
});

router.delete("/:id", async (req, res) => {
  const expense = await Expense.findById(req.params.id);
  if (!expense) return res.status(404).json({ message: "Expense not found." });
  if (!expense.submittedBy.equals(req.user._id) || expense.status !== "pending")
    return res
      .status(403)
      .json({ message: "Only the owner can delete a pending expense." });
  await expense.deleteOne();
  res.json({ message: "Expense deleted." });
});

async function review(req, res, status) {
  const expense = await Expense.findById(req.params.id);
  if (!expense) return res.status(404).json({ message: "Expense not found." });
  if (expense.status !== "pending")
    return res
      .status(409)
      .json({ message: "This expense has already been reviewed." });
  if (req.user.role === "employee")
    return res.status(403).json({ message: "Managers or admins only." });
  if (req.user.role === "manager" && expense.submittedBy.equals(req.user._id))
    return res
      .status(403)
      .json({ message: "You cannot review your own expense." });
  expense.status = status;
  expense.reviewedBy = req.user._id;
  expense.reviewedAt = new Date();
  expense.reviewNote = req.body.note || "";
  await expense.save();
  await expense.populate("submittedBy", "name email");
  await expense.populate("reviewedBy", "name");
  res.json({ expense });
}
router.patch("/:id/approve", allowRoles("manager", "admin"), (req, res) =>
  review(req, res, "approved"),
);
router.patch("/:id/reject", allowRoles("manager", "admin"), (req, res) =>
  review(req, res, "rejected"),
);

export default router;
