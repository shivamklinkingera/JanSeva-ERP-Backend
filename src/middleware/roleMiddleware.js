/**
 * Middleware to check if user has one of the allowed roles
 * @param {string[]} allowedRoles
 */
const requireRole = (allowedRoles) => {
 return async (req, res, next) => {
 try {
 if (!req.user) {
 return res.status(401).json({ error: 'User not authenticated' });
 }

 const userRole = req.user.role;

 if (!allowedRoles.includes(userRole)) {
 return res.status(403).json({ error: `Access denied. Required role: ${allowedRoles.join(' or ')}` });
 }

 next();
 } catch (err) {
 console.error('Role Middleware Error:', err);
 res.status(500).json({ error: 'Internal Server Error' });
 }
 };
};

module.exports = requireRole;