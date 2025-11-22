const express = require("express");
const router = express.Router();
const { db, init } = require("../db");
const auth = require("../middleware/auth");

// all routes here require login
router.use(auth);

// GET /vehicles -> list vehicles for this user
router.get("/", async (req, res) => {
  await init();
  const userId = req.user.userId;

  const vehicles = db.data.vehicles.filter(
    (v) => v.owner_id === userId
  );

  return res.json({ ok: true, vehicles });
});

// POST /vehicles -> add vehicle
router.post("/", async (req, res) => {
  await init();
  const userId = req.user.userId;

  const {
    vehicle_number,
    vehicle_type,
    make,
    model,
    year,
    fuel_type,
    current_mileage,
    insurance_expiry,
    service_due_date,
    permit_expiry,
    assigned_driver_id,
    status,
  } = req.body;

  if (!vehicle_number || !vehicle_type) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const vehicle = {
    id: Date.now().toString(),
    owner_id: userId,
    vehicle_number,
    vehicle_type,
    make: make || "",
    model: model || "",
    year: year || new Date().getFullYear(),
    fuel_type: fuel_type || "petrol",
    current_mileage: current_mileage || 0,
    insurance_expiry: insurance_expiry || null,
    service_due_date: service_due_date || null,
    permit_expiry: permit_expiry || null,
    assigned_driver_id: assigned_driver_id || null,
    status: status || "active",
    created_at: new Date().toISOString(),
  };

  db.data.vehicles.push(vehicle);
  await db.write();

  return res.json({ ok: true, vehicle });
});

module.exports = router;
