const connectDatabase = require("../backend/database");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { randomBytes } = require("crypto");
const User = require("../backend/models/User");

const createAdmin = async () => {
  await connectDatabase();
  if (await User.exists({ role: "admin" })) {
    console.log("An admin already exists. No changes made.");
    return;
  }

  const email = "admin@loan.local";
  const password = randomBytes(18).toString("hex");
  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({ name: "Administrator", email, password: hashedPassword, role: "admin" });
  console.log("Save the new admin login privately. It will only be shown once.");
  console.log("Email:", email);
  console.log("Password:", password);
};

createAdmin()
  .catch((error) => {
    console.error("Could not create admin.", error.name, error.code);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
