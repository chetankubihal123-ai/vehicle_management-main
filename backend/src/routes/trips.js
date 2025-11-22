const express = require("express");
const router = express.Router();
const { db, init } = require("../db");
const auth = require("../middleware/auth");

router.use(auth);

// GET /trips -> trips for vehicles owned by user
router.get("/", async (req, res) => {
  await init();
  const userId = req.user.userId;

  const userVehicles = db.data.vehicles.filter((v) => v.owner_id === userId);
  const vehicleIds = userVehicles.map((v) => v.id);

  const trips = db.data.trips.filter((t) =>
    vehicleIds.includes(t.vehicle_id)
  );

  return res.json({ ok: true, trips });
});

// POST /trips -> add trip
router.post("/", async (req, res) => {
  await init();
  const userId = req.user.userId;

  const {
    vehicle_id,
    start_mileage,
    end_mileage,
    start_location,
    end_location,
    trip_date,
    fuel_consumed,
    goods_carried,
    trip_purpose,
  } = req.body;

  if (!vehicle_id || start_mileage == null || end_mileage == null) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const trip = {
    id: Date.now().toString(),
    vehicle_id,
    driver_id: userId,
    start_mileage,
    end_mileage,
    start_location: start_location || "",
    end_location: end_location || "",
    trip_date: trip_date || new Date().toISOString().slice(0, 10),
    fuel_consumed: fuel_consumed || 0,
    goods_carried: goods_carried || "",
    trip_purpose: trip_purpose || "",
    created_at: new Date().toISOString(),
  };

  db.data.trips.push(trip);

  // also update vehicle mileage
  db.data.vehicles = db.data.vehicles.map((v) =>
    v.id === vehicle_id
      ? { ...v, current_mileage: end_mileage }
      : v
  );

  await db.write();

  return res.json({ ok: true, trip });
});

module.exports = router;
