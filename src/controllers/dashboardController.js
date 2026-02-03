const User = require('../models/User');
const Clinic = require('../models/Clinic');
const Appointment = require('../models/Appointment');

exports.getStats = async (req, res) => {
 try {
 const totalStaff = await User.countDocuments({ role: { $in: ['doctor', 'lab_staff', 'receptionist'] } });
 const todayAppointments = await Appointment.countDocuments({
 appointmentDate: {
 $gte: new Date().setHours(0, 0, 0, 0),
 $lt: new Date().setHours(23, 59, 59, 999)
 }
 });
 const pendingTests = 5; // Mock data
 const activeUsers = await User.countDocuments({ isActive: true });

 res.json({
 stats: {
 totalStaff,
 todayAppointments,
 pendingTests,
 activeUsers
 },
 activities: [
 { title: 'New staff member added', time: '2 minutes ago' },
 { title: 'Appointment completed', time: '15 minutes ago' },
 { title: 'Lab report ready', time: '1 hour ago' }
 ]
 });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.getSuperAdminStats = async (req, res) => {
 try {
 const totalClinics = await Clinic.countDocuments();
 const totalUsers = await User.countDocuments();
 const systemHealth = 100;
 const activeUsers = await User.countDocuments({ isActive: true });

 res.json({
 totalClinics,
 totalUsers,
 systemHealth,
 activeUsers
 });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.getClinicAdminStats = async (req, res) => {
 try {
 const totalStaff = await User.countDocuments({
 clinicId: req.user.clinicId,
 role: { $in: ['doctor', 'lab_staff', 'receptionist'] }
 });
 const totalDoctors = await User.countDocuments({
 clinicId: req.user.clinicId,
 role: 'doctor'
 });
 const todayAppointments = await Appointment.countDocuments({
 clinicId: req.user.clinicId,
 appointmentDate: {
 $gte: new Date().setHours(0, 0, 0, 0),
 $lt: new Date().setHours(23, 59, 59, 999)
 }
 });
 const monthlyRevenue = 50000; // Mock data

 res.json({
 totalStaff,
 totalDoctors,
 todayAppointments,
 monthlyRevenue
 });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.getDoctorStats = async (req, res) => {
 try {
 const todayAppointments = await Appointment.countDocuments({
 doctorId: req.user._id,
 appointmentDate: {
 $gte: new Date().setHours(0, 0, 0, 0),
 $lt: new Date().setHours(23, 59, 59, 999)
 }
 });
 const totalAppointments = await Appointment.countDocuments({ doctorId: req.user._id });
 const prescriptions = 25; // Mock data
 const labRequests = 12; // Mock data

 res.json({
 todayAppointments,
 totalAppointments,
 prescriptions,
 labRequests
 });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.getLabStats = async (req, res) => {
 try {
 const pendingTests = 8; // Mock data
 const completedTests = 15; // Mock data
 const urgentTests = 3; // Mock data
 const equipmentStatus = 95; // Mock data

 res.json({
 pendingTests,
 completedTests,
 urgentTests,
 equipmentStatus
 });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};

exports.getReceptionStats = async (req, res) => {
 try {
 const todayAppointments = await Appointment.countDocuments({
 clinicId: req.user.clinicId,
 appointmentDate: {
 $gte: new Date().setHours(0, 0, 0, 0),
 $lt: new Date().setHours(23, 59, 59, 999)
 }
 });
 const waitingQueue = 5; // Mock data
 const checkedInToday = 12; // Mock data
 const todayRevenue = 15000; // Mock data

 res.json({
 todayAppointments,
 waitingQueue,
 checkedInToday,
 todayRevenue
 });
 } catch (error) {
 res.status(500).json({ error: error.message });
 }
};
