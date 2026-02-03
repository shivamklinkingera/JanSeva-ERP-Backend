const mongoose = require('mongoose');

const clinicSchema = new mongoose. Schema({
 name: {
 type: String,
 required: true
 },
 address: {
 type: String,
 required: true
 },
 contactNumber: {
 type: String,
 required: true
 },
 email: {
 type: String,
 required: true
 },
 isActive: {
 type: Boolean,
 default: true
 }
}, {
 timestamps: true
});

module.exports = mongoose.model('Clinic', clinicSchema);