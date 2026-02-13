const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const util = require("util");
const { ServerConfig } = require("../../config");
const serverConfig = require("../../config/server-config");
const signAsync = util.promisify(jwt.sign);
const { v4: uuidv4 } = require("uuid");

async function checkPassword(plainPassword, encryptedPassword) {
  try {
    return bcrypt.compareSync(plainPassword, encryptedPassword);
  } catch (error) {
    throw error;
  }
}

async function generateOTP() {
  try {
    const otp = Math.floor(100000 + Math.random() * 900000);
    return otp.toString();
  } catch (error) {
    throw error;
  }
}

async function generateUUID() {
  try {
    return uuidv4();
  } catch (error) {
    throw error;
  }
}

async function createToken(email, type) {
  try {
    // const payload = typeof input === "object" ? input : { email: input };
    const payload = { email, type };
    const token = await signAsync(payload, ServerConfig.JWT_SECRET, {
      expiresIn: ServerConfig.JWT_EXPIRY,
    });
    return token;
  } catch (error) {
    throw error;
  }
}

async function verifyToken(token) {
  try {
    const data = jwt.verify(token, ServerConfig.JWT_SECRET);
    return data;
  } catch (error) {
    throw error;
  }
}

module.exports = {
  checkPassword,
  createToken,
  verifyToken,
  generateOTP,
  generateUUID,
};
