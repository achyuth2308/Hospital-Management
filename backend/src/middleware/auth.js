const { verifyAccessToken } = require('../utils/jwt');
const { sendError } = require('../utils/response');

const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError(res, 401, 'Access token required');
        }

        const token = authHeader.split(' ')[1];
        const decoded = verifyAccessToken(token);
        if (!decoded) {
            return sendError(res, 401, 'Invalid or expired access token');
        }

        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role
        };

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return sendError(res, 401, 'Access token expired');
        }
        return sendError(res, 401, 'Authentication failed');
    }
};

module.exports = { authenticate };
