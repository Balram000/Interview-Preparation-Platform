const jwt = require('jsonwebtoken');
const config = require('../config/config');

const generateToken = (id) => {
  if (!config.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is required to sign tokens');
  }
  return jwt.sign({ id }, config.jwtSecret, {
    expiresIn: config.jwtExpire || '7d'
  });
};

module.exports = generateToken;
