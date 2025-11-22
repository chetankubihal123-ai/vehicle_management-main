// backend/src/controllers/authController.js
require("dotenv").config();
const { db, init } = require("../db");
const { generateOtp, hashOtp, verifyOtpHash } = require("../utils/otp");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";
const OTP_TTL_MINUTES = Number(process.env.OTP_TTL_MINUTES || 10);

// --- Helper to produce JWT with name + role included ---
function makeToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// ---------- SEND OTP ----------
const sendOtp = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email required" });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email))
    return res.status(400).json({ error: "Invalid email" });

  await init();

  const code = generateOtp(); // e.g. "123456"
  const hashed = await hashOtp(code);
  const now = Date.now();
  const expiresAt = now + OTP_TTL_MINUTES * 60 * 1000;

  // keep single OTP per email
  db.data.otps = db.data.otps.filter((o) => o.email !== email);
  db.data.otps.push({
    id: Date.now().toString(),
    email,
    hash: hashed,
    createdAt: now,
    expiresAt,
  });

  await db.write();

  // ALWAYS return OTP in response (for dev)
  console.log("[OTP]", email, code);
  return res.json({
    ok: true,
    message: "OTP generated",
    otp: code, // frontend will show alert with this
  });
};

// ---------- VERIFY OTP ----------
const verifyOtp = async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code)
    return res.status(400).json({ error: "Email and code required" });

  await init();
  const now = Date.now();

  const otpRecord = db.data.otps.find((o) => o.email === email);
  if (!otpRecord)
    return res.status(400).json({ error: "No OTP found for this email" });

  if (otpRecord.expiresAt < now) {
    db.data.otps = db.data.otps.filter((o) => o.email !== email);
    await db.write();
    return res.status(400).json({ error: "OTP expired" });
  }

  const match = await verifyOtpHash(code, otpRecord.hash);
  if (!match) return res.status(400).json({ error: "Invalid OTP" });

  // use once
  db.data.otps = db.data.otps.filter((o) => o.email !== email);

  // find or create user (OTP login creates user if not exist)
  let user = db.data.users.find((u) => u.email === email);
  if (!user) {
    user = {
      id: Date.now().toString(),
      email,
      name: email.split("@")[0],
      role: "personal",
      createdAt: now,
      passwordHash: null,
    };
    db.data.users.push(user);
  }

  await db.write();

  const token = makeToken(user);
  return res.json({ ok: true, token, user });
};

// ---------- REGISTER (email + password) ----------
const register = async (req, res) => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name)
    return res.status(400).json({ error: "Missing fields" });

  await init();

  const exists = db.data.users.find((u) => u.email === email);
  if (exists) return res.status(400).json({ error: "User already exists" });

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = {
    id: Date.now().toString(),
    email,
    name,
    role: role || "personal",
    passwordHash,
    createdAt: Date.now(),
  };

  db.data.users.push(user);
  await db.write();

  const token = makeToken(user);
  return res.json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    token,
  });
};

// ---------- LOGIN (email + password) ----------
const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Missing email or password" });

  await init();

  const user = db.data.users.find((u) => u.email === email);
  if (!user || !user.passwordHash)
    return res.status(400).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ error: "Invalid credentials" });

  const token = makeToken(user);
  return res.json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    token,
  });
};

module.exports = {
  sendOtp,
  verifyOtp,
  register,
  login,
};
