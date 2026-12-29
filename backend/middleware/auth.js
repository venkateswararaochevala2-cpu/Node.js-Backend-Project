const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authenticateToken = async (request, response, next) => {
  const authHeader = request.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return response.status(401).send("Please log in");
  }

  let payload;
  try {
    const jwtToken = authHeader.slice(7);
    payload = jwt.verify(jwtToken, process.env.JWT_SECRET);
  } catch {
    return response.status(401).send("Session expired or invalid. Please log in again.");
  }

  request.user = await User.findById(payload.userId);
  if (!request.user) return response.status(401).send("Account not found");
  next();
};

const authorizeRoles = (...roles) => {
  return (request, response, next) => {
    if (!roles.includes(request.user.role)) {
      return response.status(403).send("Access denied");
    }
    next();
  };
};

module.exports = { authenticateToken, authorizeRoles };
