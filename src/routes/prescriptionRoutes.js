const express = require('express');
const router = express. Router();
const prescriptionController = require('../controllers/prescriptionController');
const requireAuth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.use(requireAuth);

router.get('/', requireRole(['doctor']), prescriptionController.getPrescriptions);
router.post('/', requireRole(['doctor']), prescriptionController.createPrescription);

module.exports = router;