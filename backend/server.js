const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");
const rateLimit = require("express-rate-limit");
const connectDB = require("./src/config/db");
const errorHandler = require("./src/middleware/errorHandler");

dotenv.config();

// Connect to database
connectDB();

const app = express();

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});
app.use("/api/", limiter);

// Request logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use("/api/auth", require("./src/routes/auth"));
app.use("/api/patients", require("./src/routes/patients"));
app.use("/api/doctors", require("./src/routes/doctors"));
app.use("/api/appointments", require("./src/routes/appointments"));
app.use("/api/billing", require("./src/routes/billing"));
app.use("/api/pharmacy", require("./src/routes/pharmacy"));
app.use("/api/lab", require("./src/routes/lab"));
app.use("/api/staff", require("./src/routes/staff"));
app.use("/api/wards", require("./src/routes/wards"));
app.use("/api/emr", require("./src/routes/emr"));
app.use("/api/reports", require("./src/routes/reports"));
app.use("/api/notifications", require("./src/routes/notifications"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Hospital Management API is running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// Handle 404
app.use((req, res) => {
  res
    .status(404)
    .json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`\n🏥 Hospital Management API`);
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`,
  );
});

// Graceful shutdown
process.on("unhandledRejection", (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = app;
