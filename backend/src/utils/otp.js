// backend/src/utils/otp.js
const bcrypt = require('bcryptjs');
const { nanoid } = require('nanoid');

const generateOtp = () => {
  const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit
  return code;
};

const hashOtp = async (otp) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
};

const verifyOtpHash = async (otp, hash) => {
  return bcrypt.compare(otp, hash);
};

module.exports = { generateOtp, hashOtp, verifyOtpHash };
