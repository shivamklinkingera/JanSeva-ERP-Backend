const User = require('../models/User');
const Clinic = require('../models/Clinic');
const Doctor = require('../models/Doctor');

exports.getAllUsers = async (req, res) => {
 try {
 const users = await User.find().populate('clinicId', 'name').select('-password');
 res.json(users);
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.createUser = async (req, res) => {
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

 if (role === 'doctor' && profile) {
 await Doctor.create({
 userId: user._id,
 specialization: profile.specialization,
 licenseNumber: profile.licenseNumber,
 availability: profile.availability || new Map(),
 consultationFee: profile.consultationFee || 0
 });
 }


 res.status(201).json({
 id: user._id,
 email: user.email,
 fullName: user.fullName,
 role: user.role,
 clinicId: user.clinicId
 });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.deleteUser = async (req, res) => {
 try {
 const { id } = req.params;

 const user = await User.findById(id);
 if (!user) {
 return res.status(404).json({ error: 'User not found' });
 }

 await Doctor.deleteOne({ userId: id });
 await User.findByIdAndDelete(id);

 res.json({ message: 'User deleted successfully' });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.getAllClinics = async (req, res) => {
 try {
 const clinics = await Clinic.find();
 res.json(clinics);
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.createClinic = async (req, res) => {
 try {
 const { name, address, contactNumber, email } = req.body;

 if (!name || !address || !contactNumber || !email) {
 return res.status(400).json({ error: 'All fields are required' });
 }

 const clinic = await Clinic.create({
 name,
 address,
 contactNumber,
 email
 });

 res.status(201).json(clinic);
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.deleteClinic = async (req, res) => {
 try {
 const { id } = req.params;

 const clinic = await Clinic.findById(id);
 if (!clinic) {
 return res.status(404).json({ error: 'Clinic not found' });
 }

 const usersCount = await User.countDocuments({ clinicId: id });
 if (usersCount > 0) {
 return res.status(400).json({ error: 'Cannot delete clinic with existing users' });
 }

 await Clinic.findByIdAndDelete(id);
 res.json({ message: 'Clinic deleted successfully' });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};