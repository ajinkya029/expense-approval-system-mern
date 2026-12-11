import { Router } from "express";
import User from "../models/User.js";
import { protect, allowRoles } from "../middleware/auth.js";
const router = Router();
router.get("/", protect, allowRoles("admin"), async (_req, res) => {
  const users = await User.find()
    .select("name email role createdAt")
    .sort({ createdAt: -1 });
  res.json({ users });
});
router.patch("/:id/role", protect, allowRoles("admin"), async (req, res) => {
  if (!["employee", "manager", "admin"].includes(req.body.role))
    return res.status(400).json({ message: "Invalid role." });
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true },
  ).select("name email role");
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user });
});
export default router;
