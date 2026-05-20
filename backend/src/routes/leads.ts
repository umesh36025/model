import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// POST /api/leads
router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const { propertyId, message, ownerId } = z.object({
      propertyId: z.string(),
      message: z.string().min(10),
      ownerId: z.string(),
    }).parse(req.body);

    // Prevent duplicate leads
    const existing = await prisma.lead.findFirst({
      where: { propertyId, buyerId: req.user!.id, status: { in: ["new", "contacted", "visited", "negotiating"] } },
    });
    if (existing) return res.status(409).json({ success: false, message: "You already have an active inquiry for this property" });

    const lead = await prisma.lead.create({
      data: { propertyId, message, ownerId, buyerId: req.user!.id },
      include: {
        property: { select: { id: true, title: true, price: true, images: true } },
        buyer: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    // Increment lead count on property
    await prisma.property.update({ where: { id: propertyId }, data: {} });

    res.status(201).json({ success: true, data: lead });
  } catch (err: any) {
    if (err.name === "ZodError") return res.status(400).json({ success: false, message: "Invalid input" });
    res.status(500).json({ success: false, message: "Failed to create lead" });
  }
});

// GET /api/leads/my — Buyer's leads
router.get("/my", authenticate, async (req: AuthRequest, res) => {
  try {
    const leads = await prisma.lead.findMany({
      where: { buyerId: req.user!.id },
      include: {
        property: { select: { id: true, title: true, price: true, images: true, city: true, locality: true } },
        owner: { select: { id: true, name: true, phone: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: leads });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch leads" });
  }
});

// GET /api/leads/owner — Owner's leads
router.get("/owner", authenticate, async (req: AuthRequest, res) => {
  try {
    const leads = await prisma.lead.findMany({
      where: { ownerId: req.user!.id },
      include: {
        property: { select: { id: true, title: true, price: true, images: true } },
        buyer: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: leads });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch leads" });
  }
});

// PUT /api/leads/:id
router.put("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const { status, notes } = z.object({
      status: z.enum(["new", "contacted", "visited", "negotiating", "closed", "lost"]).optional(),
      notes: z.string().optional(),
    }).parse(req.body);

    const lead = await prisma.lead.findUnique({ where: { id: req.params.id } });
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });
    if (lead.ownerId !== req.user!.id && lead.buyerId !== req.user!.id) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const updated = await prisma.lead.update({
      where: { id: req.params.id },
      data: { ...(status && { status }), ...(notes && { notes }) },
    });
    res.json({ success: true, data: updated });
  } catch {
    res.status(500).json({ success: false, message: "Failed to update lead" });
  }
});

// POST /api/leads/:id/visit
router.post("/:id/visit", authenticate, async (req: AuthRequest, res) => {
  try {
    const { date } = z.object({ date: z.string() }).parse(req.body);
    const lead = await prisma.lead.update({
      where: { id: req.params.id },
      data: { visitDate: new Date(date), status: "visited" },
    });
    res.json({ success: true, data: lead });
  } catch {
    res.status(500).json({ success: false, message: "Failed to schedule visit" });
  }
});

export default router;
