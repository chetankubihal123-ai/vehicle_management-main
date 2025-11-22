// backend/src/db.js
const path = require("path");
const { Low } = require("lowdb");
const { JSONFile } = require("lowdb/node");

const file = path.join(__dirname, "..", "data", "db.json");
const adapter = new JSONFile(file);
const db = new Low(adapter);

async function init() {
  await db.read();

  if (!db.data) {
    db.data = {};
  }

  db.data.users = db.data.users || [];
  db.data.otps = db.data.otps || [];
  db.data.vehicles = db.data.vehicles || [];
  db.data.trips = db.data.trips || [];
  db.data.expenses = db.data.expenses || [];

  await db.write();
}

module.exports = { db, init };
