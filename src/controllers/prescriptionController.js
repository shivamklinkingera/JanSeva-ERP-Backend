const Prescription = require('../models/Prescription');
const logAudit = require('../utils/auditLogger');

exports.getPrescriptions = async (req, res) => {
 try {
 const { doctorId } = req.query;
 let query = {};

 if (doctorId) query.doctorId = doctorId;

 const prescriptions = await Prescription.find(query)
 .populate('doctorId', 'fullName')
 .populate('appointmentId')
 .sort({ createdAt: -1 });

 res.json(prescriptions);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};

exports.createPrescription = async (req, res) => {
 try {
 const { appointmentId, medications, diagnosis, symptoms, notes, followUpDate } = req.body;

 const prescription = await Prescription.create({
 appointmentId,
 doctorId: req.user._id,
 medications,
 diagnosis,
 symptoms: symptoms || [],
 notes,
 followUpDate
 });

 await logAudit(req.user._id, 'CREATE_PRESCRIPTION', 'prescriptions', prescription._id, { diagnosis });

 res.status(201).json(prescription);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};