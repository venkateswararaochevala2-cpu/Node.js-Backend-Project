const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("events");
const connectDatabase = require("../database");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const app = require("../app");
const User = require("../models/User");

test("Loan application workflow", async (t) => {
  process.env.JWT_SECRET = require("crypto").randomBytes(32).toString("hex");
  const testDatabase = "loan_test_" + require("crypto").randomBytes(6).toString("hex");
  t.after(async () => {
    try {
      if (mongoose.connection.readyState === 1 && mongoose.connection.name === testDatabase) {
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  });
  await connectDatabase(testDatabase);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());

  const base = "http://127.0.0.1:" + server.address().port + "/api";
  const send = async (method, path, code, token, body) => {
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    const response = await fetch(base + path, { method, headers, body: JSON.stringify(body) });
    const text = await response.text();
    assert.equal(response.status, code, method + " " + path + " returned " + text);
    if (code < 400) {
      assert.ok(!text.includes("password"));
      return JSON.parse(text);
    }
  };

  const password = require("crypto").randomBytes(16).toString("hex");
  const account = (name) => ({ name, email: name + "@example.test", password });
  const login = async (name) => (await send("POST", "/login", 200, null, account(name))).jwtToken;
  await User.create({
    ...account("admin"),
    password: await bcrypt.hash(password, 10),
    role: "admin",
  });
  const admin = await login("admin");
  const registered = await send("POST", "/register", 201, null, {
    ...account("one"),
    role: "admin",
  });
  assert.equal(registered.role, "user");
  await send("POST", "/register", 201, null, account("two"));
  const user = await login("one");
  const other = await login("two");

  await t.test("Role checks and invalid requests", async () => {
    await send("GET", "/applications", 401);
    await send("GET", "/applications", 401, "bad-token");
    await send("POST", "/agents", 403, user, account("fake"));
    await send("POST", "/applications", 403, admin, {});
    await send("POST", "/applications", 400, user, {});
    await send("POST", "/register", 409, null, account("one"));
    await send("POST", "/login", 401, null, { ...account("one"), password: "wrongpass" });
  });

  for (const name of ["alex", "sam"]) {
    await send("POST", "/agents", 201, admin, account(name));
  }
  const alex = await login("alex");
  const sam = await login("sam");
  const agents = await send("GET", "/agents", 200, admin);
  const loan = {
    phone: "9000000000",
    loanType: "Home",
    monthlyIncome: 50000,
    amount: 700000,
    purpose: "Renovation",
    status: "Approved",
    agent: agents[0]._id,
  };
  const item = await send("POST", "/applications", 201, user, loan);
  const path = "/applications/" + item._id;
  const assign = path + "/assign";
  const update = path + "/status";
  assert.equal(item.status, "Submitted");
  assert.equal(item.agent, null);

  await t.test("Users see only their own applications", async () => {
    assert.deepEqual(await send("GET", "/applications", 200, other), []);
    await send("GET", path, 404, other);
    await send("PUT", assign, 403, user, { agentId: agents[0]._id });
    await send("PUT", update, 403, user, { status: "Approved" });
    assert.equal((await send("GET", "/applications", 200, admin)).length, 1);
    assert.deepEqual(await send("GET", "/applications", 200, alex), []);
  });

  await t.test("Assignment and agent visibility", async () => {
    await send("PUT", assign, 400, admin, { agentId: item.applicant });
    await send("PUT", assign, 200, admin, { agentId: agents[0]._id });
    assert.equal((await send("GET", path, 200, alex)).applicant.email, account("one").email);
    await send("GET", path, 404, sam);
    await send("PUT", update, 404, sam, { status: "Rejected" });
    await send("PUT", update, 400, alex, { status: "fake" });
    await send("PUT", update, 200, alex, { status: "Under review" });
    assert.equal((await send("GET", path, 200, user)).status, "Under review");
  });

  await t.test(
    "Reassignment removes old access and final status closes the application",
    async () => {
      await send("PUT", assign, 200, admin, { agentId: agents[1]._id });
      await send("GET", path, 404, alex);
      await send("PUT", update, 404, alex, { status: "Rejected" });
      await send("PUT", update, 200, sam, { status: "Documents needed" });
      await send("PUT", update, 200, sam, { status: "Approved" });
      await send("PUT", update, 404, sam, { status: "Rejected" });
      await send("PUT", assign, 404, admin, { agentId: agents[0]._id });
      assert.equal((await send("GET", path, 200, user)).status, "Approved");
    },
  );

  await t.test("Only admins can delete applications, including closed applications", async () => {
    await send("DELETE", path, 401);
    await send("DELETE", path, 403, user);
    await send("DELETE", path, 403, sam);
    await send("DELETE", "/applications/invalid-id", 400, admin);
    const result = await send("DELETE", path, 200, admin);
    assert.equal(result.message, "Application deleted successfully");
    for (const token of [admin, user, sam]) {
      await send("GET", path, 404, token);
      assert.deepEqual(await send("GET", "/applications", 200, token), []);
    }
    await send("DELETE", path, 404, admin);
    const open = await send("POST", "/applications", 201, user, loan);
    await send("DELETE", "/applications/" + open._id, 200, admin);
  });
});
