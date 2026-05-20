import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// POST /api/messages
router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const { receiverId, content, propertyId } = z.object({
      receiverId: z.string(),
      content: z.string().min(1).max(2000),
      propertyId: z.string().optional(),
    }).parse(req.body);

    if (receiverId === req.user!.id) return res.status(400).json({ success: false, message: "Cannot message yourself" });

    const message = await prisma.message.create({
      data: { senderId: req.user!.id, receiverId, content, propertyId },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } },
      },
    });

    res.status(201).json({ success: true, data: message });
  } catch (err: any) {
    if (err.name === "ZodError") return res.status(400).json({ success: false, message: "Invalid input" });
    res.status(500).json({ success: false, message: "Failed to send message" });
  }
});

// GET /api/messages/conversations
router.get("/conversations", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    // Get unique conversation partners
    const messages = await prisma.message.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Group by conversation partner
    const conversationMap = new Map<string, any>();
    for (const msg of messages) {
      const partnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      const partner = msg.senderId === userId ? msg.receiver : msg.sender;
      if (!conversationMap.has(partnerId)) {
        const unreadCount = await prisma.message.count({
          where: { senderId: partnerId, receiverId: userId, isRead: false },
        });
        conversationMap.set(partnerId, { partner, lastMessage: msg, unreadCount });
      }
    }

    res.json({ success: true, data: Array.from(conversationMap.values()) });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch conversations" });
  }
});

// GET /api/messages/thread
router.get("/thread", authenticate, async (req: AuthRequest, res) => {
  try {
    const { userId: partnerId, propertyId } = req.query;
    if (!partnerId) return res.status(400).json({ success: false, message: "userId required" });

    const where: any = {
      OR: [
        { senderId: req.user!.id, receiverId: partnerId as string },
        { senderId: partnerId as string, receiverId: req.user!.id },
      ],
    };
    if (propertyId) where.propertyId = propertyId;

    const messages = await prisma.message.findMany({
      where,
      include: { sender: { select: { id: true, name: true, avatar: true } } },
      orderBy: { createdAt: "asc" },
    });

    // Mark as read
    await prisma.message.updateMany({
      where: { senderId: partnerId as string, receiverId: req.user!.id, isRead: false },
      data: { isRead: true },
    });

    res.json({ success: true, data: messages });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch messages" });
  }
});

// PUT /api/messages/:id/read
router.put("/:id/read", authenticate, async (req: AuthRequest, res) => {
  try {
    await prisma.message.updateMany({
      where: { id: req.params.id, receiverId: req.user!.id },
      data: { isRead: true },
    });
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, message: "Failed to mark as read" });
  }
});

export default router;
