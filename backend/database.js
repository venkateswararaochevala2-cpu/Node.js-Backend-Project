require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const dns = require("dns");
const User = require("./models/User");
const Application = require("./models/Application");

const connectDatabase = async (dbName = "loan_management") => {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.startsWith("mongodb+srv://") || !new URL(uri).hostname.endsWith(".mongodb.net")) {
    throw new Error("Set MONGODB_URI to your MongoDB Atlas connection string");
  }

  // Some VPNs leave Node using a DNS resolver that cannot find Atlas SRV records.
  if (process.env.ATLAS_DNS_SERVER && dns.getServers().includes("127.0.0.1")) {
    dns.setServers([process.env.ATLAS_DNS_SERVER]);
  }
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 15000 });
  await User.init();
  await Application.init();
  console.log("Connected to MongoDB Atlas:", dbName);
};

module.exports = connectDatabase;
