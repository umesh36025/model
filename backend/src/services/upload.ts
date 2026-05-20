import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { config } from "../config";

// Configure Cloudinary
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

// Multer — store in memory for Cloudinary upload
export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",
];

export const uploadToCloudinary = (buffer: Buffer, folder: string): Promise<string> => {
  // If Cloudinary is not configured, return a placeholder image
  if (!config.cloudinary.apiKey) {
    const idx = Math.floor(Math.random() * PLACEHOLDER_IMAGES.length);
    return Promise.resolve(PLACEHOLDER_IMAGES[idx]);
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `propbazaar/${folder}`, transformation: [{ width: 1200, height: 800, crop: "limit", quality: "auto:good" }] },
      (error, result) => {
        if (error) reject(error);
        else resolve(result!.secure_url);
      }
    );
    stream.end(buffer);
  });
};
