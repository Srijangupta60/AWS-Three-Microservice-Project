
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
  GetCommand,
  PutCommand,
} = require("@aws-sdk/lib-dynamodb");

const dynamoDB = require("../config/dynamodb");

const USERS_TABLE = process.env.USERS_TABLE || "medicap-users";
const APP_ENV = process.env.APP_ENV || "dev";

// Customer registration
const registerCustomer = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const environmentEmail = `${APP_ENV}#${normalizedEmail}`;

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = {
      id: `${APP_ENV}#${crypto.randomUUID()}`,
      name: name.trim(),
      email: environmentEmail,
      emailAddress: normalizedEmail,
      password: hashedPassword,
      role: "CUSTOMER",
    };

    await dynamoDB.send(
      new PutCommand({
        TableName: USERS_TABLE,
        Item: newUser,
        ConditionExpression: "attribute_not_exists(email)",
      })
    );

    return res.status(201).json({
      message: "Customer registered successfully",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.emailAddress,
        role: newUser.role,
      },
    });
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed",
    });
  }
};

// Customer and admin login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const environmentEmail = `${APP_ENV}#${normalizedEmail}`;

    const result = await dynamoDB.send(
      new GetCommand({
        TableName: USERS_TABLE,
        Key: {
          email: environmentEmail,
        },
      })
    );

    const user = result.Item;

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.emailAddress,
        role: user.role,
        env: APP_ENV,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.emailAddress,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
};

module.exports = {
  registerCustomer,
  loginUser,
};
