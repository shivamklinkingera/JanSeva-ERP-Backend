const User = require('../models/User');

exports.getMe = async (req, res) => {
 try {
 const user = await User.findById(req.user._id)
 .populate('clinicId')
 .select('-password');

 res.json(user);
 } catch (err) {
 res.status(500).json({ error: err.message });
 }
};

exports.getUsers = async (req, res) => {
 try {
 const { role } = req.query;
 const filter = { clinicId: req.user.clinicId };
 
 if (role) {
 filter.role = role;
 }
 
 const users = await User.find(filter)
 .select('-password')
 .populate('clinicId', 'name');
 
 res.json({
 success: true,
 users
 });
 } catch (err) {
 res.status(500).json({ success: false, error: err.message });
 }
};