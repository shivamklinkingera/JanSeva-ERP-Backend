const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true
  },
  clinicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  queueNumber: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['waiting', 'called', 'with_doctor', 'completed'],
    default: 'waiting'
  },
  calledAt: Date,
  completedAt: Date,
  estimatedWaitTime: Number // in minutes
}, {
  timestamps: true
});

// Auto-generate queue number
queueSchema.pre('save', async function(next) {
  if (!this.queueNumber) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const count = await this.constructor.countDocuments({
      clinicId: this.clinicId,
      createdAt: { $gte: today, $lt: tomorrow }
    });
    
    this.queueNumber = count + 1;
  }
  next();
});

module.exports = mongoose.model('Queue', queueSchema);