const carts = require("../config/cartStore");
const medicines = require("../config/medicineStore");

// Add medicine to cart
const addToCart = (req, res) => {
  const { medicineId, quantity } = req.body;
  const userId = req.user.id;

  if (!medicineId || !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      message: "Valid medicineId and quantity are required",
    });
  }

  if (quantity > 5) {
    return res.status(400).json({
      message: "Maximum 5 units allowed per medicine",
    });
  }

  const medicine = medicines.find(
    (item) => item.id === Number(medicineId)
  );

  if (!medicine) {
    return res.status(404).json({
      message: "Medicine not found",
    });
  }

  if (quantity > medicine.stock) {
    return res.status(400).json({
      message: "Insufficient medicine stock",
    });
  }

  if (!carts[userId]) {
    carts[userId] = [];
  }

  const existingItem = carts[userId].find(
    (item) => item.medicineId === medicine.id
  );

  const newQuantity = existingItem
    ? existingItem.quantity + quantity
    : quantity;

  if (newQuantity > 5) {
    return res.status(400).json({
      message: "Maximum 5 units allowed per medicine in cart",
    });
  }

  if (existingItem) {
    existingItem.quantity = newQuantity;
  } else {
    carts[userId].push({
      medicineId: medicine.id,
      name: medicine.name,
      price: medicine.price,
      quantity,
    });
  }

  return res.status(200).json({
    message: "Medicine added to cart successfully",
    cart: carts[userId],
  });
};

// Get customer cart
const getCart = (req, res) => {
  const userId = req.user.id;
  const cart = carts[userId] || [];

  res.status(200).json({
    message: "Cart fetched successfully",
    cart,
  });
};

// Remove medicine from cart
const removeFromCart = (req, res) => {
  const userId = req.user.id;
  const medicineId = Number(req.params.medicineId);

  if (!carts[userId]) {
    return res.status(404).json({
      message: "Cart is empty",
    });
  }

  const existingItem = carts[userId].find(
    (item) => item.medicineId === medicineId
  );

  if (!existingItem) {
    return res.status(404).json({
      message: "Medicine not found in cart",
    });
  }

  carts[userId] = carts[userId].filter(
    (item) => item.medicineId !== medicineId
  );

  res.status(200).json({
    message: "Medicine removed from cart successfully",
    cart: carts[userId],
  });
};

// Update medicine quantity in cart
const updateCartQuantity = (req, res) => {
  const userId = req.user.id;
  const medicineId = Number(req.params.medicineId);
  const { quantity } = req.body;

  // Validate quantity
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      message: "Quantity must be a positive integer",
    });
  }

  // Maximum 5 units allowed
  if (quantity > 5) {
    return res.status(400).json({
      message: "Maximum 5 units allowed per medicine in cart",
    });
  }

  const cart = carts[userId] || [];

  // Find medicine in cart
  const cartItem = cart.find(
    (item) => item.medicineId === medicineId
  );

  if (!cartItem) {
    return res.status(404).json({
      message: "Medicine not found in cart",
    });
  }

  // Check medicine stock
  const medicine = medicines.find(
    (item) => item.id === medicineId
  );

  if (!medicine || quantity > medicine.stock) {
    return res.status(400).json({
      message: "Requested quantity exceeds available stock",
    });
  }

  // Update quantity
  cartItem.quantity = quantity;

  res.status(200).json({
    message: "Cart quantity updated successfully",
    cart,
  });
};

// Calculate total cart amount
const getCartTotal = (req, res) => {
  const userId = req.user.id;
  const cart = carts[userId] || [];

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalAmount = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  res.status(200).json({
    message: "Cart total calculated successfully",
    totalItems,
    totalAmount,
  });
};

// Clear all medicines from customer cart
const clearCart = (req, res) => {
  const userId = req.user.id;

  carts[userId] = [];

  res.status(200).json({
    message: "Cart cleared successfully",
    cart: carts[userId],
  });
};

module.exports = {
  addToCart,
   getCart,
   removeFromCart,
   updateCartQuantity,
   getCartTotal,
   clearCart,
};
