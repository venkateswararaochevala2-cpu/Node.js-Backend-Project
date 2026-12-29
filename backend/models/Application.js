const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    phone: { type: String, required: true, match: /^[0-9]{10}$/ },
    loanType: {
      type: String,
      required: true,
      enum: ["Personal", "Home", "Education", "Business", "Vehicle"],
    },
    amount: { type: Number, required: true, min: 1, max: Number.MAX_SAFE_INTEGER },
    monthlyIncome: { type: Number, required: true, min: 0, max: Number.MAX_SAFE_INTEGER },
    purpose: { type: String, trim: true, required: true, maxlength: 400 },
    status: {
      type: String,
      enum: ["Submitted", "Assigned", "Under review", "Documents needed", "Approved", "Rejected"],
      default: "Submitted",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Application", applicationSchema);
