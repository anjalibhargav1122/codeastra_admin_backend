const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const util = require("util");
const { ServerConfig } = require('../../config');
const serverConfig = require('../../config/server-config');
const signAsync = util.promisify(jwt.sign);

async function checkPassword(plainPassword, encryptedPassword) {
  try {
    return bcrypt.compareSync(plainPassword, encryptedPassword);
  } catch (error) {
    throw error;
  }
}

async function createToken(email) {
  try {

    const payload = { email };
    const token = await signAsync(payload, ServerConfig.JWT.SECRET, {
      expiresIn: ServerConfig.JWT.EXPIRY,
    });
    return token;
  } catch (error) {
    throw error;
  }
}

async function verifyToken(token) {
  try {
    const data = jwt.verify(token, serverConfig.JWT.SECRET);
    return data;
  } catch (error) {
    throw error;
  }
}

module.exports = {
  checkPassword,
  createToken,
  verifyToken
}