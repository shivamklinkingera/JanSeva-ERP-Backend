const express = require('express');
const router = express. Router();
const labController = require('../controllers/labController');
const requireAuth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.use(requireAuth);

router.get('/', requireRole(['doctor', 'lab_staff', 'clinic_admin']), labController.getLabTests);
router.post('/', requireRole(['doctor']), labController.createLabTest);
router.put('/:id/results', requireRole(['lab_staff']), labController.updateResults);

module.exports = router;