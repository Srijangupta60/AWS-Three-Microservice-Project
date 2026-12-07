
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { GetCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("./config/dynamodb");

const seedAdmin = require("./config/seedAdmin");
const authRoutes = require("./routes/authRoutes");

const app = express();

const PORT = process.env.PORT || 5001;
const USERS_TABLE = process.env.USERS_TABLE || "medicap-users";
const APP_ENV = process.env.APP_ENV || "dev";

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

// Protected customer profile endpoint
app.get(
  "/api/auth/profile",
  authenticateToken,
  authorizeRoles("CUSTOMER"),
  async (req, res) => {
    try {
      const result = await dynamoDB.send(
        new GetCommand({
          TableName: USERS_TABLE,
          Key: {
            email: `${APP_ENV}#${req.user.email}`,
          },
        })
      );

      const user = result.Item;

      if (!user) {
        return res.status(404).json({
          message: "Customer not found",
        });
      }

      return res.status(200).json({
        message: "Welcome to your MEDICAP customer profile",
        user: {
          id: user.id,
          name: user.name,
          email: user.emailAddress,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Profile retrieval error:", error);

      return res.status(500).json({
        message: "Unable to retrieve customer profile",
      });
    }
  }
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
  }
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
