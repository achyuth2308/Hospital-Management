const env = require('../config/env');

const errorHandler = (err, req, res, _next) => {
    console.error(`[ERROR] ${err.message}`, env.NODE_ENV === 'development' ? err.stack : '');

    // Validation errors from express-validator
    if (err.type === 'VALIDATION') {
        return res.status(422).json({
            success: false,
            message: 'Validation failed',
            errors: err.errors
        });
    }

    // Known operational errors
    if (err.isOperational) {
        return res.status(err.statusCode || 400).json({
            success: false,
            message: err.message
        });
    }

    // MySQL duplicate entry
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            success: false,
            message: 'Duplicate entry. This record already exists.'
        });
    }

    // MySQL foreign key constraint
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({
            success: false,
            message: 'Referenced record does not exist.'
        });
    }

    // Default server error
    res.status(500).json({
        success: false,
        message: env.NODE_ENV === 'production' ? 'Internal server error' : err.message
    });
};

class AppError extends Error {
    constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = { errorHandler, AppError };
