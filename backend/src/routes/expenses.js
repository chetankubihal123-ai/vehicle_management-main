const express = require("express");
const router = express.Router();
const { db, init } = require("../db");
const auth = require("../middleware/auth");

router.use(auth);

// GET /expenses
router.get("/", async (req, res) => {
  await init();
  const userId = req.user.userId;

  const userVehicles = db.data.vehicles.filter((v) => v.owner_id === userId);
  const vehicleIds = userVehicles.map((v) => v.id);

  const expenses = db.data.expenses.filter((e) =>
    vehicleIds.includes(e.vehicle_id)
  );

  return res.json({ ok: true, expenses });
});

// POST /expenses
router.post("/", async (req, res) => {
  await init();
  const userId = req.user.userId;

  const { vehicle_id, category, amount, description, expense_date } = req.body;

  if (!vehicle_id || !category || amount == null) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const expense = {
    id: Date.now().toString(),
    vehicle_id,
    user_id: userId,
    category,
    amount,
    description: description || "",
    expense_date: expense_date || new Date().toISOString().slice(0, 10),
    created_at: new Date().toISOString(),
  };

  db.data.expenses.push(expense);
  await db.write();

  return res.json({ ok: true, expense });
});

module.exports = router;
