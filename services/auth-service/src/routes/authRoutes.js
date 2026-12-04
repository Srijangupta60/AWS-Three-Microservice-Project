const express = require("express");

const {
  registerCustomer,
  loginUser,
} = require("../controllers/authController");

const router = express.Router();

// Customer registration
router.post("/register", registerCustomer);

// Customer and admin login
router.post("/login", loginUser);

module.exports = router;
