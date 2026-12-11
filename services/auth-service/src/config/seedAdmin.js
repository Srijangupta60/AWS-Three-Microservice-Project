
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { PutCommand } = require("@aws-sdk/lib-dynamodb");

const dynamoDB = require("./dynamodb");

const USERS_TABLE = process.env.USERS_TABLE || "medicap-users";
const APP_ENV = process.env.APP_ENV || "dev";

const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (
    !adminEmail ||
    !process.env.ADMIN_PASSWORD ||
    !process.env.ADMIN_NAME
  ) {
    console.log("Admin credentials not configured. Skipping admin setup.");
    return;
  }

  const hashedPassword = await bcrypt.hash(
    process.env.ADMIN_PASSWORD,
    12
  );

  const admin = {
    id: `${APP_ENV}#${crypto.randomUUID()}`,
    name: process.env.ADMIN_NAME,
    email: `${APP_ENV}#${adminEmail}`,
    emailAddress: adminEmail,
    password: hashedPassword,
    role: "ADMIN",
  };

  try {
    await dynamoDB.send(
      new PutCommand({
        TableName: USERS_TABLE,
        Item: admin,
        ConditionExpression: "attribute_not_exists(email)",
      })
    );

    console.log("Admin account initialized successfully.");
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      console.log("Admin account already exists.");
      return;
    }

    throw error;
  }
};

module.exports = seedAdmin;
