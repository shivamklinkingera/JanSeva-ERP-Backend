/**
 * Simple audit logger for MongoDB
 */
const logAudit = async (userId, action, tableName, recordId, details = {}) => {
 try {
 // Simple console logging for now
 // Can be extended to save to MongoDB audit collection
 console.log(`AUDIT: User ${userId} performed ${action} on ${tableName}:${recordId}`, details);
 } catch (err) {
 console.error('Audit Log Error:', err);
 }
};

module.exports = logAudit;