const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../utils/prisma");

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

async function register(req, res) {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: "email, password, and name are required" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, name },
    });

    // Give every new user a starter set of categories so the app is usable immediately.
    const DEFAULTS = [
      { name: "Food & Dining", icon: "utensils", color: "#f97316" },
      { name: "Transport", icon: "car", color: "#3b82f6" },
      { name: "Shopping", icon: "shopping-bag", color: "#ec4899" },
      { name: "Bills & Utilities", icon: "receipt", color: "#ef4444" },
      { name: "Entertainment", icon: "film", color: "#8b5cf6" },
      { name: "Health", icon: "heart-pulse", color: "#10b981" },
      { name: "Travel", icon: "plane", color: "#06b6d4" },
      { name: "Other", icon: "tag", color: "#6b7280" },
    ];
    await prisma.category.createMany({
      data: DEFAULTS.map((c) => ({ ...c, userId: user.id })),
    });

    const token = signToken(user.id);
    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to register" });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid email or password" });

    const token = signToken(user.id);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to log in" });
  }
}

async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, email: true, name: true, createdAt: true },
  });
  res.json(user);
}

module.exports = { register, login, me };
