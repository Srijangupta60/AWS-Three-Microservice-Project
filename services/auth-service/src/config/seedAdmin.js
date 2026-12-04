const bcrypt = require("bcryptjs");
const users = require("./userStore");

const seedAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();

  if (!adminEmail || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_NAME) {
    console.log("Admin credentials not configured. Skipping admin setup.");
    return;
  }

  const existingAdmin = users.find(
    (user) => user.email === adminEmail
  );

  if (existingAdmin) {
    console.log("Admin account already exists.");
    return;
  }

  const hashedPassword = await bcrypt.hash(
    process.env.ADMIN_PASSWORD,
    12
  );

  users.push({
    id: Date.now().toString(),
    name: process.env.ADMIN_NAME,
    email: adminEmail,
    password: hashedPassword,
    role: "ADMIN",
  });

  console.log("Admin account initialized successfully.");
};

module.exports = seedAdmin;