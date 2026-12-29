const connectDatabase = require("./database");
const express = require("express");
const path = require("path");
const routes = require("./routes/api");

const app = express();
app.use(express.json());
app.use("/api", routes);
app.use(express.static(path.join(__dirname, "../frontend/dist")));

app.use((error, request, response, next) => {
  if (error.code === 11000) return response.status(409).send("Email already registered");
  if (error.name === "CastError") return response.status(400).send("Invalid ID");
  if (error.name === "ValidationError") {
    return response
      .status(400)
      .send("Check the following fields: " + Object.keys(error.errors).join(", "));
  }
  if (error.status === 400) return response.status(400).send("Invalid JSON");
  console.error(error.name);
  response.status(500).send("Unable to process request");
});

const initializeDBAndServer = async () => {
  if (!process.env.JWT_SECRET) throw new Error("Missing JWT_SECRET");
  await connectDatabase();
  const port = process.env.PORT || 3001;
  app.listen(port, "127.0.0.1", () => {
    console.log(`Loan dashboard running at http://127.0.0.1:${port}/`);
  });
};

if (require.main === module) {
  initializeDBAndServer().catch((error) => {
    console.error("Startup failed. Check .env and database access.", error.name, error.code);
    process.exit(1);
  });
}

module.exports = app;
