import { Router } from "express";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";
import { config } from "../config";

const router = Router();

// Lazily init Razorpay only when keys are present
function getRazorpay() {
  if (!config.razorpay.keyId || config.razorpay.keyId === "rzp_test_placeholder") {
    return null;
  }
  const Razorpay = require("razorpay");
  return new Razorpay({ key_id: config.razorpay.keyId, key_secret: config.razorpay.keySecret });
}

// POST /api/payments/order — Create Razorpay order
router.post("/order", authenticate, async (req: AuthRequest, res) => {
  try {
    const { amount, type, propertyId, description } = z.object({
      amount: z.number().min(1),
      type: z.enum(["commission", "subscription", "featured", "lead", "service"]),
      propertyId: z.string().optional(),
      description: z.string(),
    }).parse(req.body);

    const razorpay = getRazorpay();
    if (!razorpay) {
      // Demo mode — create transaction without real payment
      const transaction = await prisma.transaction.create({
        data: { type, amount, status: "pending", propertyId, userId: req.user!.id, description },
      });
      return res.json({ success: true, order: { id: `demo_order_${Date.now()}`, amount: amount * 100, currency: "INR" }, transactionId: transaction.id, demo: true });
    }

    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: { userId: req.user!.id, type, propertyId: propertyId || "" },
    });

    const transaction = await prisma.transaction.create({
      data: { type, amount, status: "pending", propertyId, userId: req.user!.id, razorpayOrderId: order.id, description },
    });

    res.json({ success: true, order, transactionId: transaction.id });
  } catch (err: any) {
    if (err.name === "ZodError") return res.status(400).json({ success: false, message: "Invalid input" });
    res.status(500).json({ success: false, message: "Failed to create payment order" });
  }
});

// POST /api/payments/verify — Verify Razorpay payment
router.post("/verify", authenticate, async (req: AuthRequest, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, transactionId } = req.body;

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac("sha256", config.razorpay.keySecret).update(body).digest("hex");

    if (expectedSignature !== razorpay_signature) {
      await prisma.transaction.update({ where: { id: transactionId }, data: { status: "failed" } });
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    // Update transaction
    const transaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: { status: "completed", razorpayPaymentId: razorpay_payment_id },
    });

    // Handle post-payment actions
    if (transaction.type === "subscription") {
      const plan = transaction.metadata as any;
      await prisma.user.update({
        where: { id: req.user!.id },
        data: {
          subscription: plan?.planId || "basic",
          subscriptionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });
    }

    if (transaction.type === "featured" && transaction.propertyId) {
      const days = (transaction.metadata as any)?.days || 7;
      await prisma.property.update({
        where: { id: transaction.propertyId },
        data: { isFeatured: true, featuredUntil: new Date(Date.now() + days * 24 * 60 * 60 * 1000) },
      });
    }

    res.json({ success: true, message: "Payment verified successfully", transaction });
  } catch {
    res.status(500).json({ success: false, message: "Payment verification failed" });
  }
});

// POST /api/payments/subscribe
router.post("/subscribe", authenticate, async (req: AuthRequest, res) => {
  try {
    const { plan } = z.object({ plan: z.enum(["basic", "premium", "builder"]) }).parse(req.body);
    const prices = { basic: 999, premium: 4999, builder: 9999 };
    const amount = prices[plan];
    const razorpay = getRazorpay();

    if (!razorpay) {
      const transaction = await prisma.transaction.create({
        data: { type: "subscription", amount, status: "pending", userId: req.user!.id, description: `${plan} Plan Subscription`, metadata: { planId: plan } },
      });
      return res.json({ success: true, order: { id: `demo_order_${Date.now()}`, amount: amount * 100, currency: "INR" }, transactionId: transaction.id, amount, demo: true });
    }

    const order = await razorpay.orders.create({ amount: amount * 100, currency: "INR", receipt: `sub_${Date.now()}`, notes: { userId: req.user!.id, plan } });
    const transaction = await prisma.transaction.create({
      data: { type: "subscription", amount, status: "pending", userId: req.user!.id, razorpayOrderId: order.id, description: `${plan.charAt(0).toUpperCase() + plan.slice(1)} Plan Subscription`, metadata: { planId: plan } },
    });
    res.json({ success: true, order, transactionId: transaction.id, amount });
  } catch (err: any) {
    if (err.name === "ZodError") return res.status(400).json({ success: false, message: "Invalid plan" });
    res.status(500).json({ success: false, message: "Failed to create subscription order" });
  }
});

// POST /api/payments/feature — Feature a listing
router.post("/feature", authenticate, async (req: AuthRequest, res) => {
  try {
    const { propertyId, duration } = z.object({ propertyId: z.string(), duration: z.number().min(1) }).parse(req.body);
    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property || property.ownerId !== req.user!.id) return res.status(403).json({ success: false, message: "Not authorized" });

    const prices: Record<number, number> = { 7: 499, 14: 899, 30: 2999 };
    const amount = prices[duration] || 499;
    const razorpay = getRazorpay();

    if (!razorpay) {
      const transaction = await prisma.transaction.create({
        data: { type: "featured", amount, status: "pending", propertyId, userId: req.user!.id, description: `Featured listing for ${duration} days`, metadata: { days: duration } },
      });
      return res.json({ success: true, order: { id: `demo_order_${Date.now()}`, amount: amount * 100, currency: "INR" }, transactionId: transaction.id, amount, demo: true });
    }

    const order = await razorpay.orders.create({ amount: amount * 100, currency: "INR", receipt: `feat_${Date.now()}` });
    const transaction = await prisma.transaction.create({
      data: { type: "featured", amount, status: "pending", propertyId, userId: req.user!.id, razorpayOrderId: order.id, description: `Featured listing for ${duration} days`, metadata: { days: duration } },
    });
    res.json({ success: true, order, transactionId: transaction.id, amount });
  } catch {
    res.status(500).json({ success: false, message: "Failed to create feature order" });
  }
});

// GET /api/payments/history
router.get("/history", authenticate, async (req: AuthRequest, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user!.id },
      include: { property: { select: { id: true, title: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: transactions });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch payment history" });
  }
});

export default router;
