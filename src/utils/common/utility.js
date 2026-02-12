const crypto = require("crypto");




function generateUniqueId(byteLength = 8) {
  return crypto.randomBytes(byteLength).toString("hex");
}

function generateNumericOtp(length) {
  const range = Math.pow(10, length);
  const randomNumber = crypto.randomInt(0, range);
  return String(randomNumber).padStart(length, "0");
}

module.exports = {
  generateUniqueId,
  generateNumericOtp,
};
