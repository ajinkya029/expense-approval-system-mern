import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { signToken } from "../utils/token.js";

const router = Router();

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 8)
    return res
      .status(400)
      .json({
        message:
          "Name, valid email, and password (at least 8 characters) are required.",
      });
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists)
    return res.status(409).json({ message: "Email is already registered." });
  // Public registration always creates an employee. Privileged roles are assigned by an administrator.
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    role: "employee",
  });
  res
    .status(201)
    .json({
      token: signToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({
    email: (email || "").toLowerCase(),
  }).select("+password");
  if (!user || !(await bcrypt.compare(password || "", user.password)))
    return res.status(401).json({ message: "Email or password is incorrect." });
  res.json({
    token: signToken(user.id),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

router.get("/me", protect, (req, res) => {
  const { id, name, email, role } = req.user;
  res.json({ user: { id, name, email, role } });
});

export default router;
