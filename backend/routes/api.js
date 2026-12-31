const express = require("express");
const {
  registerUser,
  loginUser,
  createAgent,
  getAgents,
} = require("../controllers/authController");
const {
  submitApplication,
  getApplications,
  getApplication,
  assignAgent,
  updateStatus,
  deleteApplication,
} = require("../controllers/applicationController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.use(authenticateToken);
router.get("/agents", authorizeRoles("admin"), getAgents);
router.post("/agents", authorizeRoles("admin"), createAgent);

router.post("/applications", authorizeRoles("user"), submitApplication);
router.get("/applications", getApplications);
router.get("/applications/:id", getApplication);
router.put("/applications/:id/assign", authorizeRoles("admin"), assignAgent);
router.put("/applications/:id/status", authorizeRoles("agent"), updateStatus);
router.delete("/applications/:id", authorizeRoles("admin"), deleteApplication);

module.exports = router;
