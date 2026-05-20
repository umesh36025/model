import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import { createServer } from "http";
import { Server as SocketServer } from "socket.io";
import rateLimit from "express-rate-limit";
import { config } from "./config";
import { prisma } from "./utils/prisma";

// Routes
import authRoutes from "./routes/auth";
import propertyRoutes from "./routes/properties";
import leadRoutes from "./routes/leads";
import messageRoutes from "./routes/messages";
import paymentRoutes from "./routes/payments";
import adminRoutes from "./routes/admin";
import serviceRoutes from "./routes/services";
import uploadRoutes from "./routes/upload";

const app = express();
const httpServer = createServer(app);

// Socket.IO for real-time chat
const io = new SocketServer(httpServer, {
  cors: { origin: config.frontendUrl, methods: ["GET", "POST"] },
});

// Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(compression());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
if (config.nodeEnv !== "test") app.use(morgan("combined"));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: "Too many requests, please try again later." });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: "Too many auth attempts." });
app.use("/api", limiter);
app.use("/api/auth", authLimiter);

// Health check
app.get("/health", (_, res) => res.json({ status: "ok", timestamp: new Date().toISOString(), env: config.nodeEnv }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/upload", uploadRoutes);

// Socket.IO — Real-time messaging
const onlineUsers = new Map<string, string>(); // userId -> socketId

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("user:online", (userId: string) => {
    onlineUsers.set(userId, socket.id);
    io.emit("users:online", Array.from(onlineUsers.keys()));
  });

  socket.on("message:send", (data: { to: string; message: any }) => {
    const receiverSocketId = onlineUsers.get(data.to);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("message:receive", data.message);
    }
  });

  socket.on("typing:start", (data: { to: string; from: string }) => {
    const receiverSocketId = onlineUsers.get(data.to);
    if (receiverSocketId) io.to(receiverSocketId).emit("typing:start", data.from);
  });

  socket.on("typing:stop", (data: { to: string; from: string }) => {
    const receiverSocketId = onlineUsers.get(data.to);
    if (receiverSocketId) io.to(receiverSocketId).emit("typing:stop", data.from);
  });

  socket.on("disconnect", () => {
    for (const [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) { onlineUsers.delete(userId); break; }
    }
    io.emit("users:online", Array.from(onlineUsers.keys()));
  });
});

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Error:", err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: config.nodeEnv === "production" ? "Internal server error" : err.message,
    ...(config.nodeEnv !== "production" && { stack: err.stack }),
  });
});

// Start server
httpServer.listen(config.port, async () => {
  try {
    await prisma.$connect();
    console.log(`✅ Database connected`);
    console.log(`🚀 PropBazaar API running on port ${config.port}`);
    console.log(`📡 Socket.IO ready`);
  } catch (err) {
    console.error("❌ Database connection failed:", err);
    process.exit(1);
  }
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  httpServer.close(() => process.exit(0));
});

export { io };
