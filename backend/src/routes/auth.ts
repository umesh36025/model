import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { config } from "../config";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

const generateToken = (user: { id: string; role: string; email: string }) =>
  jwt.sign({ id: user.id, role: user.role, email: user.email }, config.jwtSecret, { expiresIn: "7d" });

const userSelect = {
  id: true, name: true, email: true, phone: true, role: true,
  avatar: true, isVerified: true, aadhaarVerified: true, panVerified: true,
  subscription: true, subscriptionExpiry: true, createdAt: true,
};

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      phone: z.string().regex(/^[6-9]\d{9}$/),
      password: z.string().min(8),
      role: z.enum(["buyer", "owner", "broker"]).default("buyer"),
    });

    const data = schema.parse(req.body);

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { phone: data.phone }] },
    });
    if (existing) {
      return res.status(409).json({ success: false, message: existing.email === data.email ? "Email already registered" : "Phone already registered" });
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
      data: { ...data, password: hashedPassword },
      select: userSelect,
    });

    const token = generateToken({ id: user.id, role: user.role, email: user.email });
    res.status(201).json({ success: true, message: "Account created successfully", token, user });
  } catch (err: any) {
    if (err.name === "ZodError") return res.status(400).json({ success: false, message: "Validation failed", errors: err.errors });
    res.status(500).json({ success: false, message: "Registration failed" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = z.object({ email: z.string().email(), password: z.string() }).parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = generateToken({ id: user.id, role: user.role, email: user.email });
    const { password: _, ...safeUser } = user;
    res.json({ success: true, token, user: safeUser });
  } catch (err: any) {
    if (err.name === "ZodError") return res.status(400).json({ success: false, message: "Invalid input" });
    res.status(500).json({ success: false, message: "Login failed" });
  }
});

// GET /api/auth/me
router.get("/me", authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: userSelect });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch user" });
  }
});

// POST /api/auth/send-otp
router.post("/send-otp", async (req, res) => {
  try {
    const { phone } = z.object({ phone: z.string().regex(/^[6-9]\d{9}$/) }).parse(req.body);
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await prisma.oTP.create({ data: { phone, otp, expiresAt } });

    // In production: send via Twilio
    console.log(`OTP for ${phone}: ${otp}`);
    res.json({ success: true, message: "OTP sent successfully" });
  } catch (err: any) {
    if (err.name === "ZodError") return res.status(400).json({ success: false, message: "Invalid phone number" });
    res.status(500).json({ success: false, message: "Failed to send OTP" });
  }
});

// POST /api/auth/verify-otp
router.post("/verify-otp", async (req, res) => {
  try {
    const { phone, otp } = z.object({ phone: z.string(), otp: z.string().length(6) }).parse(req.body);

    const record = await prisma.oTP.findFirst({
      where: { phone, otp, used: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });

    if (!record) return res.status(400).json({ success: false, message: "Invalid or expired OTP" });

    await prisma.oTP.update({ where: { id: record.id }, data: { used: true } });
    res.json({ success: true, message: "OTP verified successfully" });
  } catch {
    res.status(500).json({ success: false, message: "OTP verification failed" });
  }
});

// PUT /api/auth/profile
router.put("/profile", authenticate, async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      name: z.string().min(2).optional(),
      avatar: z.string().url().optional(),
    });
    const data = schema.parse(req.body);
    const user = await prisma.user.update({ where: { id: req.user!.id }, data, select: userSelect });
    res.json({ success: true, user });
  } catch {
    res.status(500).json({ success: false, message: "Profile update failed" });
  }
});

// PUT /api/auth/change-password
router.put("/change-password", authenticate, async (req: AuthRequest, res) => {
  try {
    const { currentPassword, newPassword } = z.object({
      currentPassword: z.string(),
      newPassword: z.string().min(8),
    }).parse(req.body);

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(400).json({ success: false, message: "Current password is incorrect" });

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: req.user!.id }, data: { password: hashed } });
    res.json({ success: true, message: "Password changed successfully" });
  } catch {
    res.status(500).json({ success: false, message: "Password change failed" });
  }
});

export default router;
