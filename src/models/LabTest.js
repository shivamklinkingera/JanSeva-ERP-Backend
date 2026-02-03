const mongoose = require('mongoose');

const labTestSchema = new mongoose. Schema({
 appointmentId: {
 type: mongoose. Schema. Types. ObjectId,
 ref: 'Appointment'
 },
 doctorId: {
 type: mongoose. Schema. Types. ObjectId,
 ref: 'User',
 required: true
 },
 clinicId: {
 type: mongoose. Schema. Types. ObjectId,
 ref: 'Clinic',
 required: true
 },
 testName: {
 type: String,
 required: true
 },
 testType: {
 type: String,
 enum: ['blood', 'urine', 'stool', 'imaging', 'biopsy', 'other'],
 required: true
 },
 status: {
 type: String,
 enum: ['ordered', 'sample_collected', 'in_progress', 'completed', 'cancelled'],
 default: 'ordered'
 },
 sampleCollectedAt: Date,
 results: {
 values: [{
 parameter: String,
 value: String,
 unit: String,
 normalRange: String,
 status: {
 type: String,
 enum: ['normal', 'abnormal', 'critical']
 }
 }],
 summary: String,
 recommendations: String
 },
 reportUrl: String,
 labTechnicianId: {
 type: mongoose. Schema. Types. ObjectId,
 ref: 'User'
 },
 completedAt: Date
}, {
 timestamps: true
});

module.exports = mongoose.model('LabTest', labTestSchema);