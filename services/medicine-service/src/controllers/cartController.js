
const medicines = require("../config/medicineStore");
const dynamoDB = require("../config/dynamodb");

const {
  GetCommand,
  PutCommand,
  QueryCommand,
  DeleteCommand,
  UpdateCommand,
} = require("@aws-sdk/lib-dynamodb");

const CARTS_TABLE = process.env.CARTS_TABLE || "medicap-carts";

// Get all cart items belonging to a customer
const getCartItems = async (userId) => {
  const result = await dynamoDB.send(
    new QueryCommand({
      TableName: CARTS_TABLE,
      KeyConditionExpression: "userId = :userId",
      ExpressionAttributeValues: {
        ":userId": userId,
      },
    })
  );

  // Keep medicineId as a number in API responses.
  return (result.Items || []).map((item) => ({
    medicineId: Number(item.medicineId),
    name: item.name,
    price: item.price,
    quantity: item.quantity,
  }));
};

// Add medicine to cart
const addToCart = async (req, res) => {
  try {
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

    const existingResult = await dynamoDB.send(
      new GetCommand({
        TableName: CARTS_TABLE,
        Key: {
          userId,
          medicineId: String(medicine.id),
        },
      })
    );

    const existingItem = existingResult.Item;

    const newQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    if (newQuantity > 5) {
      return res.status(400).json({
        message: "Maximum 5 units allowed per medicine in cart",
      });
    }

    if (newQuantity > medicine.stock) {
      return res.status(400).json({
        message: "Insufficient medicine stock",
      });
    }

    await dynamoDB.send(
      new PutCommand({
        TableName: CARTS_TABLE,
        Item: {
          userId,
          medicineId: String(medicine.id),
          name: medicine.name,
          price: medicine.price,
          quantity: newQuantity,
        },
      })
    );

    const cart = await getCartItems(userId);

    return res.status(200).json({
      message: "Medicine added to cart successfully",
      cart,
    });
  } catch (error) {
    console.error("Add to cart error:", error);

    return res.status(500).json({
      message: "Unable to add medicine to cart",
    });
  }
};

// Get customer cart
const getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await getCartItems(userId);

    return res.status(200).json({
      message: "Cart fetched successfully",
      cart,
    });
  } catch (error) {
    console.error("Get cart error:", error);

    return res.status(500).json({
      message: "Unable to retrieve cart",
    });
  }
};

// Remove medicine from cart
const removeFromCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const medicineId = Number(req.params.medicineId);

    const existingResult = await dynamoDB.send(
      new GetCommand({
        TableName: CARTS_TABLE,
        Key: {
          userId,
          medicineId: String(medicineId),
        },
      })
    );

    if (!existingResult.Item) {
      return res.status(404).json({
        message: "Medicine not found in cart",
      });
    }

    await dynamoDB.send(
      new DeleteCommand({
        TableName: CARTS_TABLE,
        Key: {
          userId,
          medicineId: String(medicineId),
        },
      })
    );

    const cart = await getCartItems(userId);

    return res.status(200).json({
      message: "Medicine removed from cart successfully",
      cart,
    });
  } catch (error) {
    console.error("Remove from cart error:", error);

    return res.status(500).json({
      message: "Unable to remove medicine from cart",
    });
  }
};

// Update medicine quantity in cart
const updateCartQuantity = async (req, res) => {
  try {
    const userId = req.user.id;
    const medicineId = Number(req.params.medicineId);
    const { quantity } = req.body;

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    if (quantity > 5) {
      return res.status(400).json({
        message: "Maximum 5 units allowed per medicine in cart",
      });
    }

    const existingResult = await dynamoDB.send(
      new GetCommand({
        TableName: CARTS_TABLE,
        Key: {
          userId,
          medicineId: String(medicineId),
        },
      })
    );

    if (!existingResult.Item) {
      return res.status(404).json({
        message: "Medicine not found in cart",
      });
    }

    const medicine = medicines.find(
      (item) => item.id === medicineId
    );

    if (!medicine || quantity > medicine.stock) {
      return res.status(400).json({
        message: "Requested quantity exceeds available stock",
      });
    }

    await dynamoDB.send(
      new UpdateCommand({
        TableName: CARTS_TABLE,
        Key: {
          userId,
          medicineId: String(medicineId),
        },
        UpdateExpression: "SET quantity = :quantity",
        ExpressionAttributeValues: {
          ":quantity": quantity,
        },
      })
    );

    const cart = await getCartItems(userId);

    return res.status(200).json({
      message: "Cart quantity updated successfully",
      cart,
    });
  } catch (error) {
    console.error("Update cart error:", error);

    return res.status(500).json({
      message: "Unable to update cart quantity",
    });
  }
};

// Calculate total cart amount
const getCartTotal = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await getCartItems(userId);

    const totalItems = cart.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const totalAmount = cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    return res.status(200).json({
      message: "Cart total calculated successfully",
      totalItems,
      totalAmount,
    });
  } catch (error) {
    console.error("Cart total error:", error);

    return res.status(500).json({
      message: "Unable to calculate cart total",
    });
  }
};

// Clear all medicines from customer cart
const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await dynamoDB.send(
      new QueryCommand({
        TableName: CARTS_TABLE,
        KeyConditionExpression: "userId = :userId",
        ExpressionAttributeValues: {
          ":userId": userId,
        },
      })
    );

    const items = result.Items || [];

    await Promise.all(
      items.map((item) =>
        dynamoDB.send(
          new DeleteCommand({
            TableName: CARTS_TABLE,
            Key: {
              userId: item.userId,
              medicineId: item.medicineId,
            },
          })
        )
      )
    );

    return res.status(200).json({
      message: "Cart cleared successfully",
      cart: [],
    });
  } catch (error) {
    console.error("Clear cart error:", error);

    return res.status(500).json({
      message: "Unable to clear cart",
    });
  }
};

module.exports = {
  addToCart,
  getCart,
  removeFromCart,
  updateCartQuantity,
  getCartTotal,
  clearCart,
};
