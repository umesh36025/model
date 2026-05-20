import { Router } from "express";
import { prisma } from "../utils/prisma";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";

const router = Router();

// All admin routes require admin role
router.use(authenticate, authorize("admin"));

// GET /api/admin/analytics
router.get("/analytics", async (req, res) => {
  try {
    const [
      totalProperties, totalUsers, totalLeads, transactions,
      monthlyRevenue, propertyByType, leadsByStatus, topCities,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.user.count(),
      prisma.lead.count(),
      prisma.transaction.findMany({ where: { status: "completed" }, select: { amount: true, createdAt: true } }),
      prisma.$queryRaw`
        SELECT DATE_TRUNC('month', "createdAt") as month, SUM(amount) as revenue
        FROM "Transaction" WHERE status = 'completed'
        GROUP BY month ORDER BY month DESC LIMIT 12
      `,
      prisma.property.groupBy({ by: ["type"], _count: { id: true } }),
      prisma.lead.groupBy({ by: ["status"], _count: { id: true } }),
      prisma.property.groupBy({ by: ["city"], _count: { id: true }, orderBy: { _count: { id: "desc" } }, take: 10 }),
    ]);

    const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);

    res.json({
      success: true,
      data: {
        totalProperties,
        totalUsers,
        totalLeads,
        totalRevenue,
        monthlyRevenue,
        propertyByType: propertyByType.map((p) => ({ type: p.type, count: p._count.id })),
        leadsByStatus: leadsByStatus.map((l) => ({ status: l.status, count: l._count.id })),
        topCities: topCities.map((c) => ({ city: c.city, count: c._count.id })),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch analytics" });
  }
});

// GET /api/admin/properties
router.get("/properties", async (req, res) => {
  try {
    const { status, page = "1", limit = "20" } = req.query;
    const where: any = {};
    if (status) where.status = status;

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: { owner: { select: { id: true, name: true, email: true, phone: true } } },
        orderBy: { createdAt: "desc" },
        skip: (parseInt(page as string) - 1) * parseInt(limit as string),
        take: parseInt(limit as string),
      }),
      prisma.property.count({ where }),
    ]);

    res.json({ success: true, data: properties, total, page: parseInt(page as string), totalPages: Math.ceil(total / parseInt(limit as string)) });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch properties" });
  }
});

// PUT /api/admin/properties/:id/approve
router.put("/properties/:id/approve", async (req, res) => {
  try {
    const property = await prisma.property.update({
      where: { id: req.params.id },
      data: { status: "active", isVerified: true },
    });
    res.json({ success: true, data: property, message: "Property approved" });
  } catch {
    res.status(500).json({ success: false, message: "Failed to approve property" });
  }
});

// PUT /api/admin/properties/:id/reject
router.put("/properties/:id/reject", async (req, res) => {
  try {
    const { reason } = req.body;
    const property = await prisma.property.update({
      where: { id: req.params.id },
      data: { status: "inactive", rejectionReason: reason },
    });
    res.json({ success: true, data: property, message: "Property rejected" });
  } catch {
    res.status(500).json({ success: false, message: "Failed to reject property" });
  }
});

// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const { role, page = "1", limit = "20" } = req.query;
    const where: any = {};
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: { id: true, name: true, email: true, phone: true, role: true, isVerified: true, subscription: true, createdAt: true, isActive: true },
        orderBy: { createdAt: "desc" },
        skip: (parseInt(page as string) - 1) * parseInt(limit as string),
        take: parseInt(limit as string),
      }),
      prisma.user.count({ where }),
    ]);

    res.json({ success: true, data: users, total });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch users" });
  }
});

// PUT /api/admin/users/:id/verify
router.put("/users/:id/verify", async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isVerified: true },
      select: { id: true, name: true, isVerified: true },
    });
    res.json({ success: true, data: user, message: "User verified" });
  } catch {
    res.status(500).json({ success: false, message: "Failed to verify user" });
  }
});

// PUT /api/admin/users/:id/toggle-active
router.put("/users/:id/toggle-active", async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    const updated = await prisma.user.update({ where: { id: req.params.id }, data: { isActive: !user.isActive } });
    res.json({ success: true, message: `User ${updated.isActive ? "activated" : "deactivated"}` });
  } catch {
    res.status(500).json({ success: false, message: "Failed to toggle user status" });
  }
});

// GET /api/admin/transactions
router.get("/transactions", async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        property: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    res.json({ success: true, data: transactions });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch transactions" });
  }
});

export default router;
