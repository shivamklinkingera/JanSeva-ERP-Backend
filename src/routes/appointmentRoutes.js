const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const protect = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(protect);

// Book appointment (receptionist, clinic_admin)
router.post('/', 
  requireRole(['receptionist', 'clinic_admin']), 
  appointmentController.bookAppointment
);

// Get dashboard stats
router.get('/stats', appointmentController.getDashboardStats);

// Get queue status
router.get('/queue', appointmentController.getQueue);

// Get appointments with filters
router.get('/', appointmentController.getAppointments);

// Get appointment details
router.get('/:id', appointmentController.getAppointmentDetails);

// Check-in patient (receptionist, clinic_admin)
router.put('/:id/checkin', 
  requireRole(['receptionist', 'clinic_admin']), 
  appointmentController.checkInPatient
);

// Start consultation (doctor)
router.put('/:id/start-consultation', 
  requireRole(['doctor']), 
  appointmentController.startConsultation
);

// Complete consultation (doctor)
router.put('/:id/complete-consultation', 
  requireRole(['doctor']), 
  appointmentController.completeConsultation
);

// Forward to lab assistant
router.put('/:id/forward-to-lab',
  requireRole(['doctor', 'clinic_admin']),
  appointmentController.forwardToLab
);

// Complete lab tests (lab_staff)
router.put('/:id/complete-lab-tests', 
  requireRole(['lab_staff']), 
  appointmentController.completeLabTests
);

// Process billing
router.put('/:id/billing',
  requireRole(['receptionist', 'clinic_admin']),
  appointmentController.processBilling
);

// Get lab tests for appointment
router.get('/:id/lab-tests', appointmentController.getLabTests);

// Update lab test status
router.put('/lab-tests/:id/status',
  requireRole(['lab_staff']),
  appointmentController.updateLabTestStatus
);

module.exports = router;