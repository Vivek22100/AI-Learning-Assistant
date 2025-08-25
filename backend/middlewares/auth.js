const express = require('express');
const router = express.Router();
const { loginUser } = require('../controllers/authController.js'); // Make sure this path and export are correct
const jwt = require('jsonwebtoken');


// Protect middleware
const protect = (req, res, next) => {
  let token;

  // Check for Bearer token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    // Handle malformed or invalid token
    return res.status(401).json({ message: 'Token is not valid', error: error.message });
  }
};

module.exports = {protect};