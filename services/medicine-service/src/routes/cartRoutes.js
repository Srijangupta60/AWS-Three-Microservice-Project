const express = require("express");

const { addToCart, 
        getCart , 
        removeFromCart, 
        updateCartQuantity, 
        getCartTotal,
        clearCart
     } = require("../controllers/cartController");

const {
  authenticateToken,
  requireCustomer,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Add medicine to customer cart
router.post("/", authenticateToken, requireCustomer, addToCart);

// Get cart total
router.get("/total", authenticateToken, requireCustomer, getCartTotal);
// Get customer cart
router.get("/", authenticateToken, requireCustomer, getCart);
// Remove medicine from customer cart
router.delete("/:medicineId", authenticateToken, requireCustomer, removeFromCart);
// Update medicine quantity in customer cart
router.put("/:medicineId", authenticateToken, requireCustomer, updateCartQuantity);
// Clear customer cart
router.delete("/", authenticateToken, requireCustomer, clearCart);

module.exports = router;