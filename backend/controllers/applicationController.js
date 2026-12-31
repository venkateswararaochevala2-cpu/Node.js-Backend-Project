const mongoose = require("mongoose");
const Application = require("../models/Application");
const User = require("../models/User");

const closedStatuses = ["Approved", "Rejected"];

const submitApplication = async (request, response) => {
  const { phone, loanType, amount, monthlyIncome, purpose } = request.body || {};
  if (typeof phone !== "string" || !/^\d{10}$/.test(phone)) {
    return response.status(400).send("Enter a 10-digit phone number");
  }
  if (
    !Number.isSafeInteger(amount) ||
    amount < 1 ||
    !Number.isSafeInteger(monthlyIncome) ||
    monthlyIncome < 0
  ) {
    return response
      .status(400)
      .send("Enter a positive loan amount and nonnegative income in whole rupees");
  }
  if (typeof purpose !== "string" || !purpose.trim()) {
    return response.status(400).send("Enter the loan purpose");
  }

  const application = new Application({
    applicant: request.user._id,
    phone,
    loanType,
    amount,
    monthlyIncome,
    purpose,
  });
  await application.save();
  response.status(201).send(application);
};

// Apply the same access rule to the list and the details page.
const getFilter = (user) => {
  if (user.role === "admin") return {};
  if (user.role === "agent") return { agent: user._id };
  return { applicant: user._id };
};

const getApplications = async (request, response) => {
  const applications = await Application.find(getFilter(request.user))
    .select("applicant agent amount loanType status createdAt")
    .populate("applicant", "name")
    .populate("agent", "name")
    .sort({ createdAt: -1 });
  response.send(applications);
};

const getApplication = async (request, response) => {
  const { id } = request.params;
  const filter = getFilter(request.user);
  filter._id = id;
  const application = await Application.findOne(filter)
    .populate("applicant", "name email")
    .populate("agent", "name");
  if (!application) return response.status(404).send("Application not found");
  response.send(application);
};

const assignAgent = async (request, response) => {
  const { agentId } = request.body || {};
  if (!mongoose.isObjectIdOrHexString(agentId)) {
    return response.status(400).send("Choose an agent");
  }
  const agent = await User.findOne({ _id: agentId, role: "agent" });
  if (!agent) return response.status(400).send("Choose an existing agent");

  const application = await Application.findOneAndUpdate(
    { _id: request.params.id, status: { $nin: closedStatuses } },
    { agent: agentId, status: "Assigned" },
    { new: true },
  );
  if (!application) return response.status(404).send("Application missing or already closed");
  response.send(application);
};

const updateStatus = async (request, response) => {
  const { status } = request.body || {};
  if (!["Under review", "Documents needed", ...closedStatuses].includes(status)) {
    return response.status(400).send("Choose a valid status");
  }

  // Check the assignment again at the moment the database updates the record.
  const application = await Application.findOneAndUpdate(
    { _id: request.params.id, agent: request.user._id, status: { $nin: closedStatuses } },
    { status },
    { new: true },
  );
  if (!application) return response.status(404).send("Application unavailable or already closed");
  response.send(application);
};

const deleteApplication = async (request, response) => {
  const application = await Application.findByIdAndDelete(request.params.id);
  if (!application) return response.status(404).send("Application not found");
  response.send({ message: "Application deleted successfully" });
};

module.exports = {
  submitApplication,
  getApplications,
  getApplication,
  assignAgent,
  updateStatus,
  deleteApplication,
};
