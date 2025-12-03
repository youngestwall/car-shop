import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import dotenv from "dotenv";
import { connectDB } from "./config/database.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { generalLimiter } from "./middleware/rateLimiter.js";
import { swaggerSpec, swaggerUi } from "./config/swagger.js";

// Import routes
import authRoutes from "./routes/auth.js";
import carRoutes from "./routes/cars.js";
import orderRoutes from "./routes/orders.js";
import paymentRoutes from "./routes/payments.js";
import appointmentRoutes from "./routes/appointments.js";
import articleRoutes from "./routes/articles.js";
import reviewRoutes from "./routes/reviews.js";
import customerRoutes from "./routes/customers.js";
import documentRoutes from "./routes/documents.js";
import notificationRoutes from "./routes/notifications.js";
import complaintRoutes from "./routes/complaints.js";
import adminRoutes from "./routes/admin.js";
import analyticsRoutes from "./routes/analytics.js";
import {
  startScheduledJobs,
  runInitialJobs,
} from "./services/scheduledJobsService.js";

// Load env variables
dotenv.config();

// Initialize Express
const app = express();

// Connect to Database
connectDB().then(async () => {
  // Start scheduled jobs after database connection
  await runInitialJobs();
  startScheduledJobs();
});

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.APP_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(compression());
app.use(morgan("dev"));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(generalLimiter);

// Serve uploaded files
app.use("/uploads", express.static("uploads"));

// Swagger API Documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: ".swagger-ui .topbar { display: none }",
    customSiteTitle: "CarShop API Documentation",
  })
);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/analytics", analyticsRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// 404 Handler
app.use(notFoundHandler);

// Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 CarShop Backend Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 API URL: ${process.env.API_URL}`);
  console.log("\n✓ Server started successfully\n");
});

export default app;
