require("dotenv").config();

const express = require("express");
const cors = require("cors");
const medicineRoutes = require("./routes/medicineRoutes");
const cartRoutes = require("./routes/cartRoutes");

const app = express();

const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());

// Medicine routes
app.use("/api/medicines", medicineRoutes);
app.use("/api/cart", cartRoutes);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "MEDICAP Medicine Service",
    status: "UP",
    message: "Medicine service is running successfully",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`MEDICAP Medicine Service running on port ${PORT}`);
});