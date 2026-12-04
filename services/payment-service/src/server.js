require("dotenv").config();

const express = require("express");
const cors = require("cors");

const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

const PORT = process.env.PORT || 5003;

// Middleware
app.use(cors());
app.use(express.json());

// Payment routes
app.use("/api/payments", paymentRoutes);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "MEDICAP Payment Service",
    status: "UP",
    message: "Payment service is running successfully",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`MEDICAP Payment Service running on port ${PORT}`);
});