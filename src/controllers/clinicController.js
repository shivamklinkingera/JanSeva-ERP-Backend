const Clinic = require('../models/Clinic');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const logAudit = require('../utils/auditLogger');

exports.getAllClinics = async (req, res) => {
 try {
 const clinics = await Clinic.find({ isActive: true });
 res.json(clinics);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};

exports.getLogicDoctors = async (req, res) => {
 try {
 const { clinicId } = req.query;
 let query = { role: 'doctor' };

 if (clinicId) {
 query.clinicId = clinicId;
 } else if (req.user.role !== 'super_admin') {
 query.clinicId = req.user.clinicId;
 }

 const doctors = await User.find(query)
 .populate('clinicId', 'name')
 .select('-password');

 // Get doctor profiles
 const doctorProfiles = await Doctor.find({
 userId: { $in: doctors.map(d => d._id) }
 }).populate('userId', 'fullName email');

 res.json(doctorProfiles);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};

exports.updateDoctorAvailability = async (req, res) => {
 try {
 const { id } = req.params;
 const { availability } = req.body;

 if (req.user._id.toString() !== id && !['super_admin', 'clinic_admin'].includes(req.user.role)) {
 return res.status(403).json({ error: 'Unauthorized to update this doctor availability' });
 }

 const doctor = await Doctor.findOneAndUpdate(
 { userId: id },
 { availability: new Map(Object.entries(availability)) },
 { new: true }
 ).populate('userId', 'fullName email');

 if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

 await logAudit(req.user._id, 'UPDATE_AVAILABILITY', 'doctors', id, { availability });

 res.json(doctor);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};