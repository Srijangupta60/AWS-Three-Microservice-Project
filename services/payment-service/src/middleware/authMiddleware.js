const jwt = require("jsonwebtoken");

// Verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Access token is required",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const APP_ENV = process.env.APP_ENV || "dev";

    if (decoded.env !== APP_ENV) {
      return res.status(403).json({
        message: "Token belongs to a different environment",
      });
    }

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(403).json({
      message: "Invalid or expired token",
    });
  }
};

// Allow only customers
const requireCustomer = (req, res, next) => {
  if (req.user.role !== "CUSTOMER") {
    return res.status(403).json({
      message: "Customer access only",
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  requireCustomer,
};
