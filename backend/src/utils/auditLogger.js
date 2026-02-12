const { getPool } = require('../config/database');

const logAudit = async (userId, action, entityType, entityId, metadata = null) => {
    try {
        const pool = getPool();
        await pool.execute(
            'INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata) VALUES (?, ?, ?, ?, ?)',
            [userId, action, entityType, entityId, metadata ? JSON.stringify(metadata) : null]
        );
    } catch (error) {
        console.error('[AUDIT] Failed to log:', error.message);
        // Non-critical – don't throw
    }
};

module.exports = { logAudit };
