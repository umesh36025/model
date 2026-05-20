import { Router } from "express";
import { z } from "zod";
import { prisma } from "../utils/prisma";
import { authenticate, authorize, optionalAuth, AuthRequest } from "../middleware/auth";
import { uploadMiddleware, uploadToCloudinary } from "../services/upload";
import { config } from "../config";

const router = Router();

const propertySelect = {
  id: true, title: true, description: true, type: true, listingType: true,
  status: true, price: true, priceNegotiable: true, area: true, areaUnit: true,
  bedrooms: true, bathrooms: true, floors: true, totalFloors: true, furnishing: true,
  facing: true, age: true, amenities: true, images: true, videos: true,
  address: true, city: true, state: true, pincode: true, locality: true, lat: true, lng: true,
  isFeatured: true, isVerified: true, reraNumber: true, views: true, commission: true,
  availableFrom: true, ownerId: true, createdAt: true, updatedAt: true,
  owner: { select: { id: true, name: true, email: true, phone: true, role: true, avatar: true, isVerified: true, subscription: true } },
  _count: { select: { leads: true } },
};

// GET /api/properties — List with filters
router.get("/", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const { q, city, type, listingType, minPrice, maxPrice, minArea, maxArea,
      bedrooms, furnishing, amenities, sortBy, page = "1", limit = "12", featured } = req.query;

    const where: any = { status: "active" };
    if (q) where.OR = [
      { title: { contains: q as string, mode: "insensitive" } },
      { description: { contains: q as string, mode: "insensitive" } },
      { locality: { contains: q as string, mode: "insensitive" } },
      { city: { contains: q as string, mode: "insensitive" } },
    ];
    if (city) where.city = { equals: city as string, mode: "insensitive" };
    if (type) where.type = type;
    if (listingType) where.listingType = listingType;
    if (minPrice || maxPrice) where.price = { ...(minPrice && { gte: Number(minPrice) }), ...(maxPrice && { lte: Number(maxPrice) }) };
    if (minArea || maxArea) where.area = { ...(minArea && { gte: Number(minArea) }), ...(maxArea && { lte: Number(maxArea) }) };
    if (bedrooms) where.bedrooms = { gte: Number(bedrooms) };
    if (furnishing) where.furnishing = furnishing;
    if (featured === "true") where.isFeatured = true;
    if (amenities) {
      const amenityList = Array.isArray(amenities) ? amenities : [amenities];
      where.amenities = { hasEvery: amenityList };
    }

    const orderBy: any = {
      newest: { createdAt: "desc" },
      price_asc: { price: "asc" },
      price_desc: { price: "desc" },
      popular: { views: "desc" },
    }[sortBy as string] || { createdAt: "desc" };

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(50, parseInt(limit as string));
    const skip = (pageNum - 1) * limitNum;

    const [properties, total] = await Promise.all([
      prisma.property.findMany({ where, select: propertySelect, orderBy, skip, take: limitNum }),
      prisma.property.count({ where }),
    ]);

    res.json({
      success: true,
      data: properties.map((p) => ({ ...p, leads: p._count.leads })),
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to fetch properties" });
  }
});

// GET /api/properties/featured
router.get("/featured", async (req, res) => {
  try {
    const properties = await prisma.property.findMany({
      where: { status: "active", isFeatured: true, OR: [{ featuredUntil: null }, { featuredUntil: { gt: new Date() } }] },
      select: propertySelect,
      orderBy: { views: "desc" },
      take: 12,
    });
    res.json({ success: true, data: properties });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch featured properties" });
  }
});

// GET /api/properties/my
router.get("/my", authenticate, async (req: AuthRequest, res) => {
  try {
    const properties = await prisma.property.findMany({
      where: { ownerId: req.user!.id },
      select: propertySelect,
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: properties });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch your properties" });
  }
});

// GET /api/properties/favorites
router.get("/favorites", authenticate, async (req: AuthRequest, res) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user!.id },
      include: { property: { select: propertySelect } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: favorites.map((f) => f.property) });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch favorites" });
  }
});

// GET /api/properties/nearby
router.get("/nearby", async (req, res) => {
  try {
    const { lat, lng, radius = "5" } = req.query;
    if (!lat || !lng) return res.status(400).json({ success: false, message: "lat and lng required" });

    // Haversine approximation using bounding box
    const R = 6371;
    const latDelta = (Number(radius) / R) * (180 / Math.PI);
    const lngDelta = latDelta / Math.cos((Number(lat) * Math.PI) / 180);

    const properties = await prisma.property.findMany({
      where: {
        status: "active",
        lat: { gte: Number(lat) - latDelta, lte: Number(lat) + latDelta },
        lng: { gte: Number(lng) - lngDelta, lte: Number(lng) + lngDelta },
      },
      select: propertySelect,
      take: 20,
    });
    res.json({ success: true, data: properties });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch nearby properties" });
  }
});

// GET /api/properties/:id
router.get("/:id", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: req.params.id },
      select: propertySelect,
    });
    if (!property) return res.status(404).json({ success: false, message: "Property not found" });

    // Increment view count (non-blocking)
    prisma.property.update({ where: { id: req.params.id }, data: { views: { increment: 1 } } }).catch(() => {});

    res.json({ success: true, data: { ...property, leads: (property as any)._count?.leads || 0 } });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch property" });
  }
});

// POST /api/properties
router.post("/", authenticate, uploadMiddleware.array("images", 10), async (req: AuthRequest, res) => {
  try {
    const schema = z.object({
      title: z.string().min(10),
      description: z.string().min(50),
      type: z.enum(["apartment", "villa", "plot", "commercial", "pg", "farmhouse", "warehouse", "office"]),
      listingType: z.enum(["sale", "rent", "lease"]),
      price: z.coerce.number().min(1000),
      priceNegotiable: z.coerce.boolean().optional(),
      area: z.coerce.number().min(1),
      areaUnit: z.string().default("sqft"),
      bedrooms: z.coerce.number().optional(),
      bathrooms: z.coerce.number().optional(),
      furnishing: z.string().optional(),
      facing: z.string().optional(),
      age: z.coerce.number().optional(),
      reraNumber: z.string().optional(),
      address: z.string().min(5),
      city: z.string().min(1),
      state: z.string().min(1),
      locality: z.string().min(1),
      pincode: z.string().regex(/^\d{6}$/),
      availableFrom: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const amenities = req.body["amenities[]"] ? (Array.isArray(req.body["amenities[]"]) ? req.body["amenities[]"] : [req.body["amenities[]"]]) : [];

    // Upload images to Cloudinary
    const files = req.files as Express.Multer.File[];
    const imageUrls = await Promise.all(files.map((f) => uploadToCloudinary(f.buffer, "properties")));

    // Calculate commission
    const commissionRate = config.commissionRates[data.listingType as keyof typeof config.commissionRates];

    const property = await prisma.property.create({
      data: {
        ...data,
        amenities,
        images: imageUrls,
        commission: commissionRate,
        ownerId: req.user!.id,
        availableFrom: data.availableFrom ? new Date(data.availableFrom) : undefined,
      },
      select: propertySelect,
    });

    res.status(201).json({ success: true, message: "Property submitted for review", data: property });
  } catch (err: any) {
    if (err.name === "ZodError") return res.status(400).json({ success: false, message: "Validation failed", errors: err.errors });
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to create property" });
  }
});

// PUT /api/properties/:id
router.put("/:id", authenticate, uploadMiddleware.array("images", 10), async (req: AuthRequest, res) => {
  try {
    const property = await prisma.property.findUnique({ where: { id: req.params.id } });
    if (!property) return res.status(404).json({ success: false, message: "Property not found" });
    if (property.ownerId !== req.user!.id && req.user!.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const files = req.files as Express.Multer.File[];
    const newImageUrls = files.length > 0 ? await Promise.all(files.map((f) => uploadToCloudinary(f.buffer, "properties"))) : [];
    const existingImages = req.body.existingImages ? JSON.parse(req.body.existingImages) : property.images;

    const updated = await prisma.property.update({
      where: { id: req.params.id },
      data: {
        ...req.body,
        images: [...existingImages, ...newImageUrls],
        status: "pending", // Re-review on update
      },
      select: propertySelect,
    });

    res.json({ success: true, data: updated });
  } catch {
    res.status(500).json({ success: false, message: "Failed to update property" });
  }
});

// DELETE /api/properties/:id
router.delete("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const property = await prisma.property.findUnique({ where: { id: req.params.id } });
    if (!property) return res.status(404).json({ success: false, message: "Property not found" });
    if (property.ownerId !== req.user!.id && req.user!.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
    await prisma.property.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Property deleted" });
  } catch {
    res.status(500).json({ success: false, message: "Failed to delete property" });
  }
});

// POST /api/properties/:id/favorite
router.post("/:id/favorite", authenticate, async (req: AuthRequest, res) => {
  try {
    await prisma.favorite.upsert({
      where: { userId_propertyId: { userId: req.user!.id, propertyId: req.params.id } },
      create: { userId: req.user!.id, propertyId: req.params.id },
      update: {},
    });
    res.json({ success: true, message: "Added to favorites" });
  } catch {
    res.status(500).json({ success: false, message: "Failed to add favorite" });
  }
});

// DELETE /api/properties/:id/favorite
router.delete("/:id/favorite", authenticate, async (req: AuthRequest, res) => {
  try {
    await prisma.favorite.deleteMany({ where: { userId: req.user!.id, propertyId: req.params.id } });
    res.json({ success: true, message: "Removed from favorites" });
  } catch {
    res.status(500).json({ success: false, message: "Failed to remove favorite" });
  }
});

export default router;
