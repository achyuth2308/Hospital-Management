const { sendError } = require('../utils/response');

/**
 * Role-based route protection.
 * @param  {...string} allowedRoles - Roles allowed to access the route
 */
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return sendError(res, 401, 'Authentication required');
        }

        if (!allowedRoles.includes(req.user.role)) {
            return sendError(res, 403, 'Insufficient permissions');
        }

        next();
    };
};

module.exports = { authorize };
