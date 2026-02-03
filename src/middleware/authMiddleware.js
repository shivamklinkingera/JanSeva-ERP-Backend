const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const requireAuth = async (req, res, next) => {
 try {
 const authHeader = req.headers.authorization;

 if (!authHeader) {
 return res.status(401).json({ error: 'Missing Authorization header' });
 }

 const token = authHeader.split(' ')[1];

 if (!token) {
 return res.status(401).json({ error: 'Malformed Authorization header' });
 }

 const decoded = jwt.verify(token, process.env.JWT_SECRET);
 const user = await User.findById(decoded.id).populate('clinicId');

 if (!user || !user.isActive) {
 return res.status(401).json({ error: 'Invalid or expired token' });
 }

 req.user = user;
 next();
 } catch (err) {
 console.error('Auth Middleware Error:', err);
 res.status(401).json({ error: 'Invalid or expired token' });
 }
};

module.exports = requireAuth;