const express = require('express');
const router = express. Router();
const dashboardController = require('../controllers/dashboardController');
const requireAuth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.use(requireAuth);

router.get('/stats', dashboardController.getStats);
router.get('/super-admin-stats', dashboardController.getSuperAdminStats);
router.get('/clinic-admin-stats', dashboardController.getClinicAdminStats);
router.get('/doctor-stats', dashboardController.getDoctorStats);
router.get('/lab-stats', dashboardController.getLabStats);
router.get('/reception-stats', dashboardController.getReceptionStats);

module.exports = router;