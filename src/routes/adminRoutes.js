const express = require('express');
const router = express. Router();
const adminController = require('../controllers/adminController');
const requireAuth = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

router.use(requireAuth);
router.use(requireRole(['super_admin']));

router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.delete('/users/:id', adminController.deleteUser);

router.get('/clinics', adminController.getAllClinics);
router.post('/clinics', adminController.createClinic);
router.delete('/clinics/:id', adminController.deleteClinic);

module.exports = router;