const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');

const generateToken = (id) => {
 return jwt.sign({ id }, process.env. JWT_SECRET, {
 expiresIn: process.env. JWT_EXPIRES_IN,
 });
};

exports.login = async (req, res) => {
 try {
 const { email, password } = req.body;

 if (!email || !password) {
 return res.status(400).json({ error: 'Email and password are required' });
 }

 const user = await User.findOne({ email }).populate('clinicId');

 if (!user || !user.isActive) {
 return res.status(401).json({ error: 'Invalid credentials' });
 }

 const isPasswordValid = await user.comparePassword(password);

 if (!isPasswordValid) {
 return res.status(401).json({ error: 'Invalid credentials' });
 }

 const token = generateToken(user._id);

 res.json({
 token,
 user: {
 id: user._id,
 email: user.email,
 fullName: user.fullName,
 role: user.role,
 clinic: user.clinicId
 }
 });
 } catch (error) {
 console.error('Login error:', error);
 res.status(500).json({ error: 'Internal server error' });
 }
};

exports.register = async (req, res) => {
 try {
 const { email, password, fullName, role, clinicId, profile } = req.body;

 if (!email || !password || !fullName || !role) {
 return res.status(400).json({ error: 'All required fields must be provided' });
 }

 if (role !== 'super_admin' && !clinicId) {
 return res.status(400).json({ error: 'Clinic ID is required for this role' });
 }

 const existingUser = await User.findOne({ email });
 if (existingUser) {
 return res.status(400).json({ error: 'User already exists' });
 }

 const userData = {
 email,
 password,
 fullName,
 role,
 profile: profile || {}
 };

 if (role !== 'super_admin') {
 userData.clinicId = clinicId;
 }

 const user = await User.create(userData);

 // Create role-specific profiles
 if (role === 'doctor' && profile) {
 await Doctor.create({
 userId: user._id,
 specialization: profile.specialization,
 licenseNumber: profile.licenseNumber,
 availability: profile.availability || new Map(),
 consultationFee: profile.consultationFee || 0
 });
 }


 const token = generateToken(user._id);

 res.status(201).json({
 token,
 user: {
 id: user._id,
 email: user.email,
 fullName: user.fullName,
 role: user.role,
 clinicId: user.clinicId
 }
 });
 } catch (error) {
 console.error('Registration error:', error);
 res.status(500).json({ error: 'Internal server error' });
 }
};