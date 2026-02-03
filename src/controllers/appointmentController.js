const Appointment = require('../models/Appointment');
const User = require('../models/User');
const LabTest = require('../models/LabTest');
const Queue = require('../models/Queue');

// Book new appointment
exports.bookAppointment = async (req, res) => {
  try {
    const consultationFee = req.body.consultationFee || 500;
    
    const appointment = new Appointment({
      ...req.body,
      createdBy: req.user.id,
      clinicId: req.user.clinicId,
      status: 'scheduled',
      billing: {
        consultationFee: consultationFee,
        totalAmount: consultationFee,
        paymentStatus: 'pending'
      }
    });
    
    await appointment.save();
    await appointment.populate('doctorId', 'fullName profile.specialization');
    
    // Add to queue
    const queueEntry = new Queue({
      appointmentId: appointment._id,
      clinicId: req.user.clinicId
    });
    await queueEntry.save();
    
    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully. Patient added to queue.',
      appointment,
      queueNumber: queueEntry.queueNumber,
      nextSteps: {
        queue: `Patient added to waiting queue - Queue #${queueEntry.queueNumber}`,
        billing: `Bill generated - ₹${consultationFee} pending`,
        workflow: 'Ready for check-in'
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get appointments with filters
exports.getAppointments = async (req, res) => {
  try {
    const { status, date, doctorId, page = 1, limit = 10 } = req.query;
    const filter = { clinicId: req.user.clinicId };
    
    if (status) filter.status = status;
    if (doctorId) filter.doctorId = doctorId;
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      filter.appointmentDate = { $gte: startDate, $lt: endDate };
    }
    
    const appointments = await Appointment.find(filter)
      .populate('doctorId', 'fullName profile.specialization')
      .populate('createdBy', 'fullName')
      .sort({ appointmentDate: 1, appointmentTime: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Appointment.countDocuments(filter);
    
    res.json({
      success: true,
      appointments,
      totalPages: Math.ceil(total / limit),
      currentPage: page
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Check-in patient
exports.checkInPatient = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      {
        status: 'checked_in',
        'workflow.reception.checkedInAt': new Date(),
        'workflow.reception.checkedInBy': req.user.id,
        'workflow.reception.notes': notes
      },
      { new: true }
    ).populate('doctorId', 'fullName profile.specialization');
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Patient checked in successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Start consultation
exports.startConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      {
        status: 'with_doctor',
        'workflow.doctor.consultationStarted': new Date()
      },
      { new: true }
    );
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Consultation started',
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Complete consultation and order lab tests
exports.completeConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    const { diagnosis, prescription, labTests, followUpRequired, followUpDate } = req.body;
    
    const updateData = {
      'workflow.doctor.consultationCompleted': new Date(),
      'workflow.doctor.diagnosis': diagnosis,
      'workflow.doctor.prescription': prescription,
      'workflow.doctor.followUpRequired': followUpRequired
    };
    
    if (followUpDate) {
      updateData['workflow.doctor.followUpDate'] = followUpDate;
    }
    
    if (labTests && labTests.length > 0) {
      updateData.status = 'lab_pending';
      updateData['workflow.doctor.labTestsOrdered'] = labTests;
      
      // Create lab test records
      for (const test of labTests) {
        await LabTest.create({
          appointmentId: id,
          doctorId: req.user.id,
          clinicId: req.user.clinicId,
          testName: test.testName,
          testType: test.testType,
          status: 'ordered'
        });
      }
    } else {
      updateData.status = 'completed';
    }
    
    const appointment = await Appointment.findByIdAndUpdate(id, updateData, { new: true });
    
    res.json({
      success: true,
      message: 'Consultation completed successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Assign lab tests
exports.assignLabTests = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      {
        'workflow.lab.testsAssigned': new Date(),
        'workflow.lab.assignedTo': assignedTo
      },
      { new: true }
    );
    
    // Update lab test records
    await LabTest.updateMany(
      { appointmentId: id },
      { labTechnicianId: assignedTo }
    );
    
    res.json({
      success: true,
      message: 'Lab tests assigned successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Complete lab tests
exports.completeLabTests = async (req, res) => {
  try {
    const { id } = req.params;
    const { reportUrl } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      {
        status: 'lab_completed',
        'workflow.lab.testsCompleted': new Date(),
        'workflow.lab.reportGenerated': new Date(),
        'workflow.lab.reportUrl': reportUrl
      },
      { new: true }
    );
    
    // Update lab test records
    await LabTest.updateMany(
      { appointmentId: id },
      { status: 'completed', completedAt: new Date() }
    );
    
    res.json({
      success: true,
      message: 'Lab tests completed successfully',
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update appointment status
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('doctorId', 'fullName profile.specialization');
    
    res.json({
      success: true,
      message: 'Appointment status updated',
      appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get appointment details
exports.getAppointmentDetails = async (req, res) => {
  try {
    const { id } = req.params;
    
    const appointment = await Appointment.findById(id)
      .populate('doctorId', 'fullName profile.specialization')
      .populate('createdBy', 'fullName')
      .populate('workflow.reception.checkedInBy', 'fullName')
      .populate('workflow.lab.assignedTo', 'fullName');
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    // Get related lab tests
    const labTests = await LabTest.find({ appointmentId: id })
      .populate('labTechnicianId', 'fullName');
    
    res.json({
      success: true,
      appointment,
      labTests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const stats = await Promise.all([
      Appointment.countDocuments({
        clinicId: req.user.clinicId,
        appointmentDate: { $gte: today, $lt: tomorrow }
      }),
      Appointment.countDocuments({
        clinicId: req.user.clinicId,
        appointmentDate: { $gte: today, $lt: tomorrow },
        status: 'checked_in'
      }),
      Appointment.countDocuments({
        clinicId: req.user.clinicId,
        status: 'lab_pending'
      }),
      Appointment.aggregate([
        {
          $match: {
            clinicId: req.user.clinicId,
            appointmentDate: { $gte: today, $lt: tomorrow },
            'billing.paymentStatus': 'paid'
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$billing.totalAmount' }
          }
        }
      ])
    ]);
    
    res.json({
      success: true,
      stats: {
        todayAppointments: stats[0],
        checkedInToday: stats[1],
        labPending: stats[2],
        todayRevenue: stats[3][0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get queue status
exports.getQueue = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const appointments = await Appointment.find({
      clinicId: req.user.clinicId,
      appointmentDate: { $gte: today, $lt: tomorrow }
    })
    .populate('doctorId', 'fullName profile.specialization')
    .populate('createdBy', 'fullName')
    .sort({ createdAt: 1 });
    
    // Get queue entries for these appointments
    const appointmentIds = appointments.map(apt => apt._id);
    const queueEntries = await Queue.find({
      appointmentId: { $in: appointmentIds }
    });
    
    // Create a map of appointment ID to queue number
    const queueMap = {};
    queueEntries.forEach(q => {
      queueMap[q.appointmentId.toString()] = q.queueNumber;
    });
    
    const queue = appointments.map(apt => ({
      queueId: apt._id,
      queueNumber: queueMap[apt._id.toString()] || Math.floor(Math.random() * 50) + 1,
      appointmentId: apt.appointmentId,
      patientName: apt.patientInfo.name,
      patientPhone: apt.patientInfo.phone,
      doctorName: apt.doctorId.fullName,
      time: apt.appointmentTime,
      status: 'waiting',
      appointmentStatus: apt.status,
      priority: apt.priority,
      waitingSince: apt.createdAt,
      billing: apt.billing
    }));
    
    res.json({
      success: true,
      queue
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Process billing
exports.processBilling = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentMethod, paidAmount, labCharges = 0 } = req.body;
    
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    
    const totalAmount = appointment.billing.consultationFee + labCharges;
    const paymentStatus = paidAmount >= totalAmount ? 'paid' : 'partial';
    
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      id,
      {
        'billing.labCharges': labCharges,
        'billing.totalAmount': totalAmount,
        'billing.paymentMethod': paymentMethod,
        'billing.paidAmount': paidAmount,
        'billing.paymentStatus': paymentStatus,
        'billing.paidAt': new Date()
      },
      { new: true }
    );
    
    res.json({
      success: true,
      message: 'Payment processed successfully',
      billing: updatedAppointment.billing
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Forward to lab assistant
exports.forwardToLab = async (req, res) => {
  try {
    const { id } = req.params;
    const { labAssistantId, priority = 'normal', instructions } = req.body;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      {
        status: 'lab_pending',
        'workflow.lab.testsAssigned': new Date(),
        'workflow.lab.assignedTo': labAssistantId
      },
      { new: true }
    ).populate('workflow.lab.assignedTo', 'fullName');
    
    // Update lab tests with assignment
    await LabTest.updateMany(
      { appointmentId: id },
      { 
        labTechnicianId: labAssistantId,
        status: 'sample_collected'
      }
    );
    
    res.json({
      success: true,
      message: 'Appointment forwarded to lab assistant successfully',
      appointment,
      labAssistant: appointment.workflow.lab.assignedTo?.fullName
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get lab tests for appointment
exports.getLabTests = async (req, res) => {
  try {
    const { id } = req.params;
    
    const labTests = await LabTest.find({ appointmentId: id })
      .populate('labTechnicianId', 'fullName')
      .populate('doctorId', 'fullName');
    
    res.json({
      success: true,
      labTests
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update lab test status
exports.updateLabTestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, results, notes } = req.body;
    
    const labTest = await LabTest.findByIdAndUpdate(
      id,
      { 
        status,
        results,
        notes,
        ...(status === 'completed' && { completedAt: new Date() })
      },
      { new: true }
    );
    
    res.json({
      success: true,
      message: 'Lab test status updated successfully',
      labTest
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};