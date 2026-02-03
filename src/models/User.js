const mongoose = require('mongoose');
const idGenerator = require('../utils/idGenerator');

const userSchema = new mongoose. Schema({
 userId: {
 type: String,
 unique: true
 },
 email: {
 type: String,
 required: true,
 unique: true,
 lowercase: true
 },
 password: {
 type: String,
 required: true,
 minlength: 6
 },
 fullName: {
 type: String,
 required: true
 },
 role: {
 type: String,
 enum: ['super_admin', 'clinic_admin', 'doctor', 'lab_staff', 'receptionist'],
 required: true
 },
 clinicId: {
 type: mongoose. Schema. Types. ObjectId,
 ref: 'Clinic',
 required: function() { return this.role !== 'super_admin'; }
 },
 isActive: {
 type: Boolean,
 default: true
 },
 profile: {
 phone: String,
 specialization: String,
 experience: String,
 shift: String,
 department: String,
 certification: String,
 address: String,
 emergencyContact: String
 }
}, {
 timestamps: true
});

userSchema.pre('save', async function(next) {
 if (!this.isModified('password') && this.userId) return next();

 // Generate custom user ID if not exists
 if (!this.userId) {
 this.userId = idGenerator.generateByRole(this.role, this.profile);
 }

 // Hash password if modified
 if (this.isModified('password')) {
 const bcrypt = require('bcryptjs');
 this.password = await bcrypt.hash(this.password, 12);
 }

 next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
 const bcrypt = require('bcryptjs');
 return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);