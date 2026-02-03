const mongoose = require('mongoose');

const doctorSchema = new mongoose. Schema({
 userId: {
 type: mongoose. Schema. Types. ObjectId,
 ref: 'User',
 required: true
 },
 specialization: {
 type: String,
 required: true
 },
 licenseNumber: {
 type: String,
 required: true,
 unique: true
 },
 availability: {
 type: Map,
 of: [String],
 default: new Map()
 },
 consultationFee: {
 type: Number,
 default: 0
 }
}, {
 timestamps: true
});

module.exports = mongoose.model('Doctor', doctorSchema);