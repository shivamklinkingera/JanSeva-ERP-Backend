const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  appointmentId: {
    type: String,
    unique: true,
    required: true
  },
  patientInfo: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    age: Number,
    gender: { type: String, enum: ['male', 'female', 'other'] },
    address: String,
    emergencyContact: String
  },
  clinicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appointmentDate: {
    type: Date,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true
  },
  appointmentType: {
    type: String,
    enum: ['consultation', 'follow_up', 'emergency', 'routine_checkup'],
    default: 'consultation'
  },
  status: {
    type: String,
    enum: ['scheduled', 'checked_in', 'with_doctor', 'lab_pending', 'lab_completed', 'completed', 'cancelled', 'no_show'],
    default: 'scheduled'
  },
  workflow: {
    reception: {
      checkedInAt: Date,
      checkedInBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      notes: String
    },
    doctor: {
      consultationStarted: Date,
      consultationCompleted: Date,
      diagnosis: String,
      prescription: String,
      labTestsOrdered: [{
        testName: String,
        testType: String,
        priority: { type: String, enum: ['normal', 'urgent', 'stat'], default: 'normal' },
        instructions: String
      }],
      followUpRequired: Boolean,
      followUpDate: Date
    },
    lab: {
      testsAssigned: Date,
      assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      sampleCollected: Date,
      testsCompleted: Date,
      reportGenerated: Date,
      reportUrl: String
    }
  },
  billing: {
    consultationFee: { type: Number, default: 0 },
    labCharges: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ['pending', 'partial', 'paid'], default: 'pending' },
    paymentMethod: String,
    paidAmount: { type: Number, default: 0 },
    paidAt: Date
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'emergency'],
    default: 'normal'
  },
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Generate appointment ID
appointmentSchema.pre('save', async function(next) {
  if (!this.appointmentId) {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.constructor.countDocuments({
      createdAt: { $gte: new Date().setHours(0, 0, 0, 0) }
    });
    this.appointmentId = `APT${date}${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Appointment', appointmentSchema);