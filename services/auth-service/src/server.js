const seedAdmin = require("./config/seedAdmin");
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const users = require("./config/userStore");

const authRoutes = require("./routes/authRoutes");

const app = express();

const PORT = process.env.PORT || 5001;

const {
  authenticateToken,
  authorizeRoles,
} = require("./middleware/authMiddleware");

// Middleware
app.use(cors());
app.use(express.json());

// Health check API
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "MEDICAP Auth Service",
    status: "UP",
    message: "Authentication service is running successfully",
  });
});

// Protected customer endpoint
// Protected customer endpoint
app.get(
  "/api/auth/profile",
  authenticateToken,
  authorizeRoles("CUSTOMER"),
  (req, res) => {
    const user = users.find((item) => item.id === req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    res.status(200).json({
      message: "Welcome to your MEDICAP customer profile",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  },
);

// Protected admin dashboard endpoint
app.get(
  "/api/auth/admin/dashboard",
  authenticateToken,
  authorizeRoles("ADMIN"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome to the MEDICAP Admin Dashboard",
      user: req.user,
    });
  },
);

// Authentication routes
app.use("/api/auth", authRoutes);

// Initialize admin and start server
const startServer = async () => {
  await seedAdmin();

  app.listen(PORT, () => {
    console.log(`MEDICAP Auth Service running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start Auth Service:", error);
  process.exit(1);
});
