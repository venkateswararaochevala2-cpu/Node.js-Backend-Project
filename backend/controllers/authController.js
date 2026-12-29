const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// The route decides the role. Ignore any role sent in the form.
const createAccount = async (request, response, role) => {
  const { name, email, password } = request.body || {};
  if (typeof name !== "string" || !name.trim() || typeof email !== "string") {
    return response.status(400).send("Enter your name and email");
  }
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    return response
      .status(400)
      .send("Password must have at least 8 characters and at most 72 bytes");
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hashedPassword, role });
  await user.save();
  response.status(201).send({ name: user.name, email: user.email, role: user.role });
};

const registerUser = (request, response) => createAccount(request, response, "user");
const createAgent = (request, response) => createAccount(request, response, "agent");

const loginUser = async (request, response) => {
  const { email, password } = request.body || {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    Buffer.byteLength(password) > 72
  ) {
    return response.status(400).send("Check your email and password");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return response.status(401).send("Invalid email or password");
  }
  const payload = { userId: user._id };
  const jwtToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "2h" });
  response.send({ jwtToken, name: user.name, role: user.role });
};

const getAgents = async (request, response) => {
  const agents = await User.find({ role: "agent" }).select("name email").sort({ name: 1 });
  response.send(agents);
};

module.exports = { registerUser, loginUser, createAgent, getAgents };
