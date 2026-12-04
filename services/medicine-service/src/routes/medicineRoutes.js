const express = require("express");

const {
  getMedicines,
  getMedicineById,
} = require("../controllers/medicineController");

const router = express.Router();

// Get all medicines
router.get("/", getMedicines);
// Get medicine by ID
router.get("/:id", getMedicineById);

module.exports = router;