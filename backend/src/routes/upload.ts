import { Router } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import { uploadMiddleware, uploadToCloudinary } from "../services/upload";

const router = Router();

// POST /api/upload/image
router.post("/image", authenticate, uploadMiddleware.single("image"), async (req: AuthRequest, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" });
    const url = await uploadToCloudinary(req.file.buffer, "misc");
    res.json({ success: true, url });
  } catch {
    res.status(500).json({ success: false, message: "Upload failed" });
  }
});

// POST /api/upload/images
router.post("/images", authenticate, uploadMiddleware.array("images", 10), async (req: AuthRequest, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files?.length) return res.status(400).json({ success: false, message: "No files uploaded" });
    const urls = await Promise.all(files.map((f) => uploadToCloudinary(f.buffer, "properties")));
    res.json({ success: true, urls });
  } catch {
    res.status(500).json({ success: false, message: "Upload failed" });
  }
});

export default router;
