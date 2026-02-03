const LabTest = require('../models/LabTest');
const logAudit = require('../utils/auditLogger');

exports.getLabTests = async (req, res) => {
 try {
 const { doctorId, status } = req.query;
 let query = {};

 if (doctorId) query.doctorId = doctorId;
 if (status) query.status = status;

 if (req.user.role !== 'super_admin') {
 query.clinicId = req.user.clinicId;
 }

 const labTests = await LabTest.find(query)
 .populate('doctorId', 'fullName')
 .populate('labTechnicianId', 'fullName')
 .sort({ createdAt: -1 });

 res.json(labTests);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};

exports.createLabTest = async (req, res) => {
 try {
 const { testName, testType, appointmentId } = req.body;

 const labTest = await LabTest.create({
 appointmentId,
 doctorId: req.user._id,
 clinicId: req.user.clinicId,
 testName,
 testType,
 status: 'ordered'
 });

 await logAudit(req.user._id, 'CREATE_LAB_TEST', 'labtests', labTest._id, { testName });

 res.status(201).json(labTest);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};

exports.updateResults = async (req, res) => {
 try {
 const { id } = req.params;
 const { results, status } = req.body;

 const labTest = await LabTest.findByIdAndUpdate(
 id,
 {
 results,
 status: status || 'completed',
 labTechnicianId: req.user._id,
 completedAt: new Date()
 },
 { new: true }
 );

 if (!labTest) return res.status(404).json({ error: 'Lab test not found' });

 await logAudit(req.user._id, 'UPDATE_LAB_RESULTS', 'labtests', id, { status });

 res.json(labTest);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};