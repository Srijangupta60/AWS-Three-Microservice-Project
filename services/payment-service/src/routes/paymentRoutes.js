const express = require("express");

const {
  processPayment,
  downloadReceipt,
  getPaymentHistory,
} = require("../controllers/paymentController");

const {
  authenticateToken,
  requireCustomer,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Process dummy payment
router.post("/", authenticateToken, requireCustomer, processPayment);

// Get payment history for logged-in customer
router.get("/", authenticateToken, requireCustomer, getPaymentHistory);

// Download payment receipt
router.get(
  "/:transactionId/receipt",
  authenticateToken,
  requireCustomer,
  downloadReceipt
);

module.exports = router;